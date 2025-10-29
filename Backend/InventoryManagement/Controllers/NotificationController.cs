using Microsoft.AspNetCore.Mvc;
using InventoryManagement.Interfaces.Managers;
using System.Text;
using System.Text.Json;
using System.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using Org.BouncyCastle.Crypto.Engines;
using Microsoft.Identity.Client.Extensibility;

namespace InventoryManagement.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class NotificationController : ControllerBase
    {
        private readonly INotificationManager _notificationManager;
        private readonly IAnalyticsManager _analyticsManager;
        private readonly ILogger<NotificationController> _logger;
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;
        private readonly string _mistralApiKey;
        private readonly string _mistralModel;
        private readonly double _mistralTemperature;
        private readonly string _mistralBaseUrl;

        public NotificationController(
            INotificationManager notificationManager,
            IAnalyticsManager analyticsManager,
            ILogger<NotificationController> logger,
            IHttpClientFactory httpClientFactory,
            IConfiguration configuration)
        {
            _notificationManager = notificationManager;
            _analyticsManager = analyticsManager;
            _logger = logger;
            _httpClient = httpClientFactory.CreateClient("AIClient");
            _configuration = configuration;
            _mistralApiKey = _configuration["MistralAI:ApiKey"] ?? "";
            _mistralModel = _configuration["MistralAI:Model"] ?? "mistral-small-latest";
            _mistralTemperature = double.TryParse(_configuration["MistralAI:Temperature"], out var temp) ? temp : 0.7;
            _mistralBaseUrl = _configuration["MistralAI:BaseUrl"] ?? "https://api.mistral.ai/v1";
        }

        [HttpGet("ai-notification")]
        public async Task<IActionResult> GetAiNotification()
        {
            try
            {
                _logger.LogInformation("Getting analytics notifications for all event types");

                // Step 1: Get mathematical analytics insights for all event types
                var analyticsInsights = await _analyticsManager.GenerateInsightsPerEventTypeAsync();
                
                // Step 2: Send each insight to AI for better notification text
                var notifications = new List<object>();
                
                foreach (var insight in analyticsInsights)
                {
                    try
                    {
                        var notification = await GetAiEnhancedNotification(insight);
                        notifications.Add(new
                        {
                            eventType = insight.ContextData.ContainsKey("eventType") ? insight.ContextData["eventType"] : "",
                            eventTypeLabel = insight.ContextData.ContainsKey("eventTypeLabel") ? insight.ContextData["eventTypeLabel"] : "",
                            message = notification.message,
                            severity = notification.severity
                        });
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, $"Failed to get AI notification for event type: {insight.ContextData.GetValueOrDefault("eventType", "unknown")}");
                        // Fallback to direct formatting
                        var fallback = FormatNotificationDirectly(insight);
                        notifications.Add(new
                        {
                            eventType = insight.ContextData.ContainsKey("eventType") ? insight.ContextData["eventType"] : "",
                            eventTypeLabel = insight.ContextData.ContainsKey("eventTypeLabel") ? insight.ContextData["eventTypeLabel"] : "",
                            message = fallback.message,
                            severity = fallback.severity
                        });
                    }
                }

                return Ok(new
                {
                    notifications = notifications,
                    totalCount = notifications.Count
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting analytics notifications");
                // Fallback to single notification
                return Ok(new
                {
                    notifications = new List<object>
                    {
                        new
                        {
                            eventType = "overall",
                            eventTypeLabel = "Overall",
                            message = "Dashboard analysis completed successfully",
                            severity = 1
                        }
                    },
                    totalCount = 1
                });
            }
        }

        private async Task<(string message, int severity)> GetAiEnhancedNotification(AnalyticsInsight insight)
        {
            try
            {
                var prompt = CreateAiPromptWithFindings(insight);
                var aiResponse = await CallMistral(prompt);
                var (message, aiSeverity) = ParseMistralResponse(aiResponse, insight);
                return (message, aiSeverity);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to get AI enhanced notification, using direct formatting");
                return FormatNotificationDirectly(insight);
            }
        }

        private string CreateAiPromptWithFindings(AnalyticsInsight insight)
        {
            return $@"You are a creative and context-aware AI assistant that crafts concise, varied, and highly actionable notification messages based on mathematical analytics insights.

INPUT (Mathematical Analysis Insight Object):
InsightType: {insight.InsightType}
Title: {insight.Title}
Description: {insight.Description}
Severity: {insight.Severity} (1=Success ✅, 2=Warning ⚠️, 3=Information ℹ️, 4=Critical 🚨)
Trend: {insight.Trend}
PercentageChange: {insight.PercentageChange:F1}%
MetricValue: {insight.MetricValue:F0}
ThresholdValue: {insight.ThresholdValue:F0}
Recommendation: {insight.Recommendation}
ContextData: {JsonSerializer.Serialize(insight.ContextData)}

GOAL: Write a unique, engaging, and clear notification (max 500 characters) that:

Starts with the correct emoji based on the content tone
 ✅ (Success/Positive news), ⚠️ (Warning/Caution), ℹ️ (Information/Neutral), 🚨 (Critical/Urgent)

Summarizes the analytical finding in simple, human language

Gives 3–4 actionable, non-repetitive suggestions tailored to the insight

Incorporates personalized elements from ContextData like store type, location, or audience when possible

Varies language style and avoids repeating previous phrasings — be unpredictable, insightful, and specific

DETERMINE SEVERITY BASED ON CONTENT:
- Use ✅ (Severity 1-2) for: Good news, positive trends, improvements, success stories, growth, achievements
- Use ⚠️ (Severity 2) for: Warnings, cautions, attention needed, monitoring required
- Use ℹ️ (Severity 3) for: Neutral information, general updates, no urgent action needed
- Use 🚨 (Severity 3-4) for: Critical issues, urgent problems, declining performance, failures

IMPORTANT: Choose the emoji and tone based on whether the insight represents good news (1-2) or concerning news (3-4), not just the original severity level but DO NOT JUSTIFY WHY YOU CHOSE THE EMOJI.

RESPONSE FORMAT:
Only output a single plain string, no markdown, no bullet points, no JSON. The content should look like a real push notification, not a generic template. Your first sentence should be a 5-7 letter sentence that summarise the notificaion like (Workshop event is On fire) or (Exhibition event needs your attention) Think of something like that yourself based on the insights.

ADDITIONAL INSTRUCTION:
You must assume that a user will read multiple notifications like this daily. Your goal is to make each one feel fresh, relevant, and human-written. Avoid copy-paste style outputs. Rephrase common advice with creativity.";
        }

        private async Task<string> CallMistral(string prompt)
        {
            var requestBody = new
            {
                model = _mistralModel,
                temperature = _mistralTemperature,
                messages = new[]
                {
                    new { role = "user", content = prompt }
                }
            };
            var json = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            var request = new HttpRequestMessage(HttpMethod.Post, $"{_mistralBaseUrl}/chat/completions");
            request.Content = content;
            request.Headers.Add("Authorization", $"Bearer {_mistralApiKey}");
            var response = await _httpClient.SendAsync(request);
            response.EnsureSuccessStatusCode();
            var responseContent = await response.Content.ReadAsStringAsync();
            _logger.LogInformation($"Raw Mistral response: {responseContent}");
            return responseContent;
        }

        private (string message, int severity) ParseMistralResponse(string aiResponse, AnalyticsInsight insight)
        {
            try
            {
                using var document = JsonDocument.Parse(aiResponse);
                var root = document.RootElement;
                if (root.TryGetProperty("choices", out var choices) && choices.GetArrayLength() > 0)
                {
                    var message = choices[0].GetProperty("message");
                    var content = message.GetProperty("content").GetString() ?? "";
                    var cleanResponse = content.Trim()
                        .Replace("\r", " ")
                        .Replace("\"", "")
                        .Replace("'", "");
                    
                    // Parse severity from AI response (look for severity indicators in the content)
                    var aiSeverity = DetermineSeverityFromContent(cleanResponse, insight.Severity);
                    
                    // Ensure it's not too long (allow up to 500 characters as per the prompt)
                    if (cleanResponse.Length > 500)
                        cleanResponse = cleanResponse.Substring(0, 497) + "...";
                    
                    if (string.IsNullOrWhiteSpace(cleanResponse) || cleanResponse.Length < 10)
                        return FormatNotificationDirectly(insight);
                    
                    return (cleanResponse, aiSeverity);
                }
                return FormatNotificationDirectly(insight);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to parse Mistral response, using direct formatting");
                return FormatNotificationDirectly(insight);
            }
        }

        private int DetermineSeverityFromContent(string content, int originalSeverity)
        {
            // AI should indicate severity in the content, but fallback to original if not clear
            var lowerContent = content.ToLower();
            
            // Look for positive indicators (severity 1-2)
            if (lowerContent.Contains("excellent") || lowerContent.Contains("outstanding") || 
                lowerContent.Contains("great") || lowerContent.Contains("amazing") || 
                lowerContent.Contains("success") || lowerContent.Contains("improved") ||
                lowerContent.Contains("increased") || lowerContent.Contains("growth") ||
                lowerContent.Contains("positive") || lowerContent.Contains("congratulations"))
            {
                return 1; // Success
            }
            
            // Look for warning indicators (severity 2)
            if (lowerContent.Contains("warning") || lowerContent.Contains("caution") || 
                lowerContent.Contains("attention") || lowerContent.Contains("monitor") ||
                lowerContent.Contains("watch") || lowerContent.Contains("consider"))
            {
                return 2; // Warning
            }
            
            // Look for critical indicators (severity 4)
            if (lowerContent.Contains("critical") || lowerContent.Contains("urgent") || 
                lowerContent.Contains("immediate") || lowerContent.Contains("emergency") ||
                lowerContent.Contains("serious") || lowerContent.Contains("danger") ||
                lowerContent.Contains("failed") || lowerContent.Contains("declined"))
            {
                return 4; // Critical
            }
            
            // Default to information (severity 3) for neutral content
            return 3; // Information
        }

        private (string message, int severity) FormatNotificationDirectly(AnalyticsInsight insight)
        {
            var emoji = GetEmojiForInsight(insight);
            var message = $"{emoji} {insight.Description} - {insight.Recommendation}";

            // Ensure message is not too long
            if (message.Length > 500)
            {
                message = message.Substring(0, 497) + "...";
            }

            return (message, insight.Severity);
        }

        private string GetEmojiForInsight(AnalyticsInsight insight)
        {
            return insight.Severity switch
            {
                1 => "✅", // Success
                2 => "⚠️", // Warning
                3 => "ℹ️", // Information
                4 => "🚨", // Critical
                _ => "ℹ️"  // Default to Information
            };
        }


    }
} 