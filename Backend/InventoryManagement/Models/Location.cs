using System.ComponentModel.DataAnnotations.Schema;

namespace InventoryManagement.Models
{
    [Table("Location")]
    public class Location
    {
        public int Id { get; set; }
        public string Name { get; set; }
    }
} 