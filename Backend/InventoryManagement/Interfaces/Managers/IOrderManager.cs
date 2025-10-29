using InventoryManagement.Models;

namespace InventoryManagement.Interfaces.Repositories
{
    public interface IOrderRepository
    {
        Task<IEnumerable<Order>> GetAllAsync();
        Task<Order> CreateOrderAsync(Order order);   // Accepting an order object instead of items list
        Task<Order> GetOrderByIdAsync(int orderId);  // For fetching orders by ID
        Task<Response> RemoveOrderAsync(int orderId); // For removing orders
    }
}
