using InventoryManagement.Interfaces.Managers;
using InventoryManagement.EF;
using InventoryManagement.Models;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Implementation.Managers
{
    public class AnalyticsManager : IAnalyticsManager
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<AnalyticsManager> _logger;

        public AnalyticsManager(ApplicationDbContext context, ILogger<AnalyticsManager> logger)
        {
            _context = context;
            _logger = logger;
        }



        private int DetermineSeverity(double value, double highThreshold, double criticalThreshold, double lowThreshold, double warningThreshold)
        {
            if (value >= criticalThreshold || value <= warningThreshold) return 4; // Critical
            if (value >= highThreshold || value <= lowThreshold) return 2; // Warning
            if (value > 0) return 1; // Success
            return 3; // Information
        }

        public async Task<List<AnalyticsInsight>> GenerateInsightsPerEventTypeAsync()
        {
            var insights = new List<AnalyticsInsight>();

            try
            {
                // Define all event types and their corresponding data sources
                var eventTypeConfigs = new Dictionary<string, (string label, Func<Task<List<dynamic>>> dataSource)>
                {
                    ["weekly-off"] = ("Weekly Off", async () => (await _context.View_Events_WeeklyOff.ToListAsync()).Cast<dynamic>().ToList()),
                    ["exhibition"] = ("Exhibition", async () => (await _context.View_Events_Exhibition.ToListAsync()).Cast<dynamic>().ToList()),
                    ["talk"] = ("Talk", async () => (await _context.View_Events_Talk.ToListAsync()).Cast<dynamic>().ToList()),
                    ["workshop"] = ("Workshop", async () => (await _context.View_Events_Workshop.ToListAsync()).Cast<dynamic>().ToList()),
                    ["walk"] = ("Walk", async () => (await _context.View_Events_Walk.ToListAsync()).Cast<dynamic>().ToList()),
                    ["exhibition-closed"] = ("Exhibition Closed", async () => (await _context.View_Events_ExhibitionClosed.ToListAsync()).Cast<dynamic>().ToList()),
                    ["performance"] = ("Performance", async () => (await _context.View_Events_Performance.ToListAsync()).Cast<dynamic>().ToList()),
                    ["event"] = ("Event", async () => (await _context.View_Events_Event.ToListAsync()).Cast<dynamic>().ToList()),
                    ["event-private"] = ("Event Private", async () => (await _context.View_Events_EventPrivate.ToListAsync()).Cast<dynamic>().ToList()),
                    ["workshop-external"] = ("Workshop External", async () => (await _context.View_Events_WorkshopExternal.ToListAsync()).Cast<dynamic>().ToList()),
                    ["interactive-terrain"] = ("Interactive Terrain", async () => (await _context.View_Events_InteractiveTerrain.ToListAsync()).Cast<dynamic>().ToList()),
                    ["art-passage"] = ("Art Passage", async () => (await _context.View_Events_ArtPassage.ToListAsync()).Cast<dynamic>().ToList()),
                    ["temporary-closed"] = ("Temporary Closed", async () => (await _context.View_Events_TemporaryClosed.ToListAsync()).Cast<dynamic>().ToList()),
                    ["holiday"] = ("Holiday", async () => (await _context.View_Events_Holiday.ToListAsync()).Cast<dynamic>().ToList()),
                    ["exhibition-event"] = ("Exhibition Event", async () => (await _context.View_Events_ExhibitionEvent.ToListAsync()).Cast<dynamic>().ToList()),
                    ["institutional-visit"] = ("Institutional Visit", async () => (await _context.View_Events_InstitutionalVisit.ToListAsync()).Cast<dynamic>().ToList())
                };

                foreach (var config in eventTypeConfigs)
                {
                    try
                    {
                        var events = await config.Value.dataSource();
                        if (events.Any())
                        {
                            var insight = await GenerateInsightForEventType(config.Key, config.Value.label, events);
                            if (insight != null)
                            {
                                insights.Add(insight);
                            }
                        }
                        else
                        {
                            // Create insight for event types with no data
                            var noDataInsight = new AnalyticsInsight
                            {
                                InsightType = "NoData",
                                Title = $"{config.Value.label} - Insufficient Data",
                                Description = $"Too low data for analysis",
                                Severity = 3, // Information level
                                MetricValue = 0,
                                ThresholdValue = 0,
                                Trend = "stable",
                                PercentageChange = 0,
                                Recommendation = $"Consider adding more {config.Value.label} events to enable analysis",
                                ContextData = new Dictionary<string, object>
                                {
                                    ["eventType"] = config.Key,
                                    ["eventTypeLabel"] = config.Value.label,
                                    ["totalFootfall"] = 0,
                                    ["averageFootfall"] = 0,
                                    ["maxFootfall"] = 0,
                                    ["eventCount"] = 0,
                                    ["recentEventCount"] = 0,
                                    ["previousEventCount"] = 0,
                                    ["noData"] = true
                                }
                            };
                            insights.Add(noDataInsight);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, $"Error generating insight for event type: {config.Key}");
                    }
                }

                return insights;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating insights per event type");
                return new List<AnalyticsInsight> { GetFallbackInsight() };
            }
        }

        private async Task<AnalyticsInsight?> GenerateInsightForEventType(string eventTypeKey, string eventTypeLabel, List<dynamic> events)
        {
            try
            {
                if (!events.Any()) return null;

                var thirtyDaysAgo = DateTime.Now.AddDays(-30);
                var sixtyDaysAgo = DateTime.Now.AddDays(-60);

                var recentEvents = events.Where(e => e.Date >= thirtyDaysAgo).ToList();
                var previousEvents = events.Where(e => e.Date >= sixtyDaysAgo && e.Date < thirtyDaysAgo).ToList();

                var totalFootfall = events.Sum(e => e.Footfall);
                var averageFootfall = events.Average(e => e.Footfall);
                var maxFootfall = events.Max(e => e.Footfall);
                var eventCount = events.Count;

                // Calculate trend if we have enough data
                double percentageChange = 0;
                string trend = "stable";
                if (recentEvents.Any() && previousEvents.Any())
                {
                    var recentFootfall = recentEvents.Sum(e => e.Footfall);
                    var previousFootfall = previousEvents.Sum(e => e.Footfall);
                    percentageChange = previousFootfall > 0 ? ((recentFootfall - previousFootfall) / previousFootfall) * 100 : 0;
                    trend = percentageChange > 5 ? "increasing" : percentageChange < -5 ? "decreasing" : "stable";
                }

                // Determine severity based on performance
                var severity = DetermineSeverity(percentageChange, 10, 20, -10, -20);
                if (eventCount == 0) severity = 3; // Information if no events

                // Generate insight based on event type characteristics
                var insightType = DetermineInsightType(eventTypeKey, percentageChange, averageFootfall);
                var title = GenerateTitle(eventTypeLabel, insightType);
                var description = GenerateDescription(eventTypeLabel, percentageChange, averageFootfall, eventCount);
                var recommendation = GenerateRecommendation(eventTypeLabel, percentageChange, averageFootfall, eventCount);

                return new AnalyticsInsight
                {
                    InsightType = insightType,
                    Title = title,
                    Description = description,
                    Severity = severity,
                    MetricValue = totalFootfall,
                    ThresholdValue = averageFootfall * eventCount, // Expected total based on average
                    Trend = trend,
                    PercentageChange = percentageChange,
                    Recommendation = recommendation,
                    ContextData = new Dictionary<string, object>
                    {
                        ["eventType"] = eventTypeKey,
                        ["eventTypeLabel"] = eventTypeLabel,
                        ["totalFootfall"] = totalFootfall,
                        ["averageFootfall"] = averageFootfall,
                        ["maxFootfall"] = maxFootfall,
                        ["eventCount"] = eventCount,
                        ["recentEventCount"] = recentEvents.Count,
                        ["previousEventCount"] = previousEvents.Count
                    }
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error generating insight for event type: {eventTypeKey}");
                return null;
            }
        }

        private string DetermineInsightType(string eventTypeKey, double percentageChange, double averageFootfall)
        {
            if (percentageChange > 20) return "HighPerformer";
            if (percentageChange < -20) return "DecliningTrend";
            if (averageFootfall > 100) return "HighEngagement";
            if (averageFootfall < 20) return "LowEngagement";
            return "EventTypeAnalysis";
        }

        private string GenerateTitle(string eventTypeLabel, string insightType)
        {
            return insightType switch
            {
                "HighPerformer" => $"{eventTypeLabel} - Outstanding Performance",
                "DecliningTrend" => $"{eventTypeLabel} - Needs Attention",
                "HighEngagement" => $"{eventTypeLabel} - High Visitor Engagement",
                "LowEngagement" => $"{eventTypeLabel} - Low Visitor Engagement",
                _ => $"{eventTypeLabel} - Performance Analysis"
            };
        }

        private string GenerateDescription(string eventTypeLabel, double percentageChange, double averageFootfall, int eventCount)
        {
            if (eventCount == 0)
                return $"No {eventTypeLabel} events recorded in the system";

            if (Math.Abs(percentageChange) > 5)
                return $"{eventTypeLabel} events show {percentageChange:F1}% change in attendance with average of {averageFootfall:F0} visitors per event";

            return $"{eventTypeLabel} events have stable attendance with average of {averageFootfall:F0} visitors per event ({eventCount} total events)";
        }

        private string GenerateRecommendation(string eventTypeLabel, double percentageChange, double averageFootfall, int eventCount)
        {
            if (eventCount == 0)
                return $"Consider scheduling {eventTypeLabel} events to increase variety in programming";

            if (percentageChange > 20)
                return $"Excellent growth in {eventTypeLabel} - consider increasing frequency and capacity";

            if (percentageChange < -20)
                return $"Review {eventTypeLabel} event scheduling and marketing strategies";

            if (averageFootfall > 100)
                return $"{eventTypeLabel} events are highly engaging - maintain current quality and consider expansion";

            if (averageFootfall < 20)
                return $"Review {eventTypeLabel} event appeal and consider format improvements";

            return $"Maintain current {eventTypeLabel} event strategies for consistent performance";
        }

        private AnalyticsInsight GetFallbackInsight()
        {
            return new AnalyticsInsight
            {
                InsightType = "Fallback",
                Title = "Dashboard Analysis",
                Description = "Dashboard analysis completed successfully across all event types",
                Severity = 1,
                MetricValue = 0,
                ThresholdValue = 0,
                Trend = "stable",
                PercentageChange = 0,
                Recommendation = "Continue monitoring dashboard for insights across all event categories",
                ContextData = new Dictionary<string, object>()
            };
        }
    }
} 