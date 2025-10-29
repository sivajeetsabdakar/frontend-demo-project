using System.ComponentModel.DataAnnotations.Schema;

namespace InventoryManagement.Models
{
    [Table("ActivityCategory")]
    public class ActivityCategory
    {
        public int Id { get; set; }
        public string Name { get; set; }
    }
} 