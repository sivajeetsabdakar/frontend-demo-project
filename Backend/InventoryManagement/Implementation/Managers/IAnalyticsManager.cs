namespace InventoryManagement.Interfaces.Managers
{
    public interface IAnalyticsManager
    {
        Task<List<AnalyticsInsight>> GenerateInsightsPerEventTypeAsync();
    }

    public class AnalyticsInsight
    {
        public string InsightType { get; set; } = "";
        public string Title { get; set; } = "";
        public string Description { get; set; } = "";
        public int Severity { get; set; } = 3; // 1-4
        public double MetricValue { get; set; } = 0;
        public double ThresholdValue { get; set; } = 0;
        public string Trend { get; set; } = ""; // "increasing", "decreasing", "stable"
        public double PercentageChange { get; set; } = 0;
        public string Recommendation { get; set; } = "";
        public Dictionary<string, object> ContextData { get; set; } = new();
    }
} 