using InventoryManagement.Models;

namespace InventoryManagement.Interfaces.Managers
{
    public interface IProductManager
    {
        Task<Product> GetByIdAsync(int id);
        Task<IEnumerable<Product>> GetAllAsync();
        Task AddAsync(Product product);
        Task UpdateAsync(Product product);
        Task<bool> CheckStockAsync(int productId, int quantity);
        Task<bool> DeleteAsync(int id); 
    }
}
