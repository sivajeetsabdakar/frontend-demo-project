using InventoryManagement.Interfaces.Managers;
using InventoryManagement.Interfaces.Repositories;
using InventoryManagement.Models;

namespace InventoryManagement.Implementation.Managers
{
    public class ProductManager : IProductManager
    {
        private readonly IProductRepository _productRepository;
        private readonly ILogger<ProductManager> _logger; 

        public ProductManager(IProductRepository productRepository, ILogger<ProductManager> logger)
        {
            _productRepository = productRepository;
            _logger = logger;
        }

        public Task AddAsync(Product product)
        {
            _logger.LogInformation("Adding new product with Name: {ProductName}.", product.Name);
            return _productRepository.AddAsync(product);
        }

        public Task<bool> CheckStockAsync(int productId, int quantity)
        {
            _logger.LogInformation("Checking stock for product with ID {ProductId} and Quantity {Quantity}.", productId, quantity);
            return _productRepository.CheckStockAsync(productId, quantity);
        }

        public async Task<IEnumerable<Product>> GetAllAsync()
        {
            _logger.LogInformation("Fetching all products.");
            var products = await _productRepository.GetAllAsync();
            _logger.LogInformation("Fetched {ProductCount} products.", products?.Count());
            return products;
        }

        public Task<Product> GetByIdAsync(int id)
        {
            _logger.LogInformation("Fetching product with ID {ProductId}.", id);
            return _productRepository.GetByIdAsync(id);
        }

        public Task UpdateAsync(Product product)
        {
            _logger.LogInformation("Updating product with ID {ProductId}.", product.Id);
            return _productRepository.UpdateAsync(product);
        }

        public Task<bool> DeleteAsync(int id)
        {
            _logger.LogInformation("Deleting product with ID {ProductId}.", id);
            return _productRepository.DeleteAsync(id);
        }

    }
}
