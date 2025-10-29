using System.ComponentModel.DataAnnotations.Schema;

namespace InventoryManagement.Models
{
    [Table("EventGenre")]
    public class EventGenre
    {
        public int Id { get; set; }
        public string Name { get; set; }
    }
} 