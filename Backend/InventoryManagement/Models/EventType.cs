using System.ComponentModel.DataAnnotations.Schema;

namespace InventoryManagement.Models
{
    [Table("EventType")]
    public class EventType
    {
        public int Id { get; set; }
        public string Name { get; set; }
    }
} 