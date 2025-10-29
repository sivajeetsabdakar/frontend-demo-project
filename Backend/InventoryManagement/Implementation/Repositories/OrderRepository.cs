using InventoryManagement.Interfaces.Repositories;
using InventoryManagement.MockData;
using InventoryManagement.Models;

public class OrderRepository : IOrderRepository
{
    private readonly ILogger<OrderRepository> _logger;
    public OrderRepository(ILogger<OrderRepository> logger)
    {
        _logger = logger;
    }

    public async Task<IEnumerable<Order>> GetAllAsync()
    {
        _logger.LogInformation("Fetching all orders.");
        return await Task.FromResult(MockOrderData.MockOrders);
    }

    public async Task<Order> CreateOrderAsync(Order order)
    {
        await Task.Delay(100);
        MockOrderData.MockOrders.Add(order);
        order.Status = "Fulfilled";
        return order;
    }
   
    public async Task<Order> GetOrderByIdAsync(int orderId)
    {
        var order = MockOrderData.MockOrders.FirstOrDefault(o => o.Id == orderId);
        return await Task.FromResult(order); 
    }

    public async Task<Response> RemoveOrderAsync(int orderId)
    {
        var order = MockOrderData.MockOrders.FirstOrDefault(o => o.Id == orderId);
        if (order != null)
        {
            MockOrderData.MockOrders.Remove(order);
            return new Response(true, "Order canceled successfully.");
        }
        return new Response(false, "Order not found.");
    }
}
