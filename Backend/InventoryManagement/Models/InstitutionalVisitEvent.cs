namespace InventoryManagement.Models
{
    public class InstitutionalVisitEvent
    {
        public int Id { get; set; }
        public DateTime Date { get; set; }
        public string Day { get; set; }
        public string Location { get; set; }
        public string EventType { get; set; }
        public string EventName { get; set; }
        public string Description { get; set; }
        public string EventGenre { get; set; }
        public string ActivityCategory { get; set; }
        public string VisitorCategory { get; set; }
        public string Institution { get; set; }
        public int Footfall { get; set; }
        public bool IsActive { get; set; }
    }
} 