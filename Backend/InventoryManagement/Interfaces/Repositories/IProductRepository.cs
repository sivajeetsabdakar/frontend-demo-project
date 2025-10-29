using InventoryManagement.Models;

namespace InventoryManagement.Interfaces.Repositories
{
    public interface IProductRepository
    {
        Task<Product> GetByIdAsync(int id);
        Task<IEnumerable<Product>> GetAllAsync();
        Task AddAsync(Product product);
        Task UpdateAsync(Product product);
        Task<bool> CheckStockAsync(int productId, int quantity);
        Task<bool> DeleteAsync(int productId);
    }
}
