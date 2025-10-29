using InventoryManagement.Models;

namespace InventoryManagement.MockData
{
    public static class MockProdutData
    {
        public static List<Product> MockProducts = new List<Product>
            {
                new Product { Id = 1, Name = "Product A", Price = 10, StockQuantity = 80 },
                new Product { Id = 2, Name = "Product B", Price = 15, StockQuantity = 50 },
                new Product { Id = 3, Name = "Product C", Price = 20, StockQuantity = 200 }
            };
        
    }
    public static class MockOrderData
    {
        public static List<Order> MockOrders = new List<Order>
        {
            new Order
            {
                Id = 1,
                Items = new List<OrderItem>
                {
                    new OrderItem
                    {
                        ProductId = 1,
                        Quantity = 20,
                    },
                },
                Status = "Pending Fulfillment",
                CreatedDate = DateTime.UtcNow,
                FulfilledDate = null
            },
            new Order
            {
                Id = 2,
                Items = new List<OrderItem>
                {
                    new OrderItem
                    {
                        ProductId = 2,
                        Quantity = 50,
                    },
                },
                Status = "Pending Fulfillment",
                CreatedDate = DateTime.UtcNow,
                FulfilledDate = null
            },
            new Order
            {
                Id = 3,
                Items = new List<OrderItem>
                {
                    new OrderItem
                    {
                        ProductId = 3,
                        Quantity = 50,
                    },
                },
                Status = "Pending Fulfillment",
                CreatedDate = DateTime.UtcNow,
                FulfilledDate = null
            },
        };
    }
}