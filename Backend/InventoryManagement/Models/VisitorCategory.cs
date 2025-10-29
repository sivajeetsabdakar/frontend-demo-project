using System.ComponentModel.DataAnnotations.Schema;

namespace InventoryManagement.Models
{
    [Table("VisitorCategory")]
    public class VisitorCategory
    {
        public int Id { get; set; }
        public string Name { get; set; }
    }
} 