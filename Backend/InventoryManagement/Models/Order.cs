namespace InventoryManagement.Models
{
    public class Order
    {
        public int Id { get; set; }
        public List<OrderItem> Items { get; set; }
        public string Status { get; set; } 
        public DateTime CreatedDate { get; set; }
        public DateTime? FulfilledDate { get; set; }
    }

    public class OrderItem
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }

}
