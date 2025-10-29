using InventoryManagement.Models;

namespace InventoryManagement.Interfaces.Managers
{
    public interface IOrderManager
    {
        Task<IEnumerable<Order>> GetAllAsync();
        Task<Order> PlaceOrderAsync(List<OrderItem> items); // Place order requires items
        Task<Response> CancelOrderAsync(int orderId);  // Cancel order
    }
}
