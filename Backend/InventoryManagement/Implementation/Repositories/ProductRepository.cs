using InventoryManagement.Interfaces.Repositories;
using InventoryManagement.MockData;
using InventoryManagement.Models;

namespace InventoryManagement.Implementation.Repositories
{
    public class ProductRepository : IProductRepository
    {
        private static int _idCounter = 3;
        private readonly ILogger<ProductRepository> _logger; 

        public ProductRepository(ILogger<ProductRepository> logger)
        {
            _logger = logger;
        }

        public async Task<Product> GetByIdAsync(int id)
        {

            var product = MockProdutData.MockProducts.FirstOrDefault(p => p.Id == id);

            return await Task.FromResult(product);
        }

        public async Task<IEnumerable<Product>> GetAllAsync()
        {
            _logger.LogInformation("Fetching all products.");
            return await Task.FromResult(MockProdutData.MockProducts);
        }

        public Task AddAsync(Product product)
        {
            _logger.LogInformation("Adding new product with Name: {ProductName}.", product.Name);

            product.Id = Interlocked.Increment(ref _idCounter);
            MockProdutData.MockProducts.Add(product);

            _logger.LogInformation("Product with ID {ProductId} added successfully.", product.Id);
            return Task.CompletedTask;
        }

        public async Task UpdateAsync(Product product)
        {
            _logger.LogInformation("Updating product with ID {ProductId}.", product.Id);

            var existingProduct = MockProdutData.MockProducts.FirstOrDefault(p => p.Id == product.Id);

            if (existingProduct == null)
            {
                _logger.LogWarning("Product with ID {ProductId} not found for update.", product.Id);
                return;
            }

            existingProduct.Name = product.Name;
            existingProduct.Price = product.Price;
            existingProduct.StockQuantity = product.StockQuantity;

            _logger.LogInformation("Product with ID {ProductId} updated successfully.", product.Id);
            await Task.CompletedTask;
        }

        public async Task<bool> CheckStockAsync(int productId, int quantity)
        {
            _logger.LogInformation("Checking stock for product with ID {ProductId} and Quantity {Quantity}.", productId, quantity);

            var product = MockProdutData.MockProducts.FirstOrDefault(p => p.Id == productId);

            if (product == null)
            {
                _logger.LogWarning("Product with ID {ProductId} not found.", productId);
                return await Task.FromResult(false);
            }

            bool hasStock = product.StockQuantity >= quantity;

            if (!hasStock)
            {
                _logger.LogWarning("Insufficient stock for product with ID {ProductId}. Available stock: {AvailableStock}.", productId, product.StockQuantity);
            }

            return await Task.FromResult(hasStock);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            _logger.LogInformation("Deleting product with ID {ProductId}.", id);

            var product = MockProdutData.MockProducts.FirstOrDefault(p => p.Id == id);

            if (product == null)
            {
                _logger.LogWarning("Product with ID {ProductId} not found for deletion.", id);
                return await Task.FromResult(false); // Product not found
            }

            MockProdutData.MockProducts.Remove(product);
            _logger.LogInformation("Product with ID {ProductId} deleted successfully.", id);

            return await Task.FromResult(true); // Product successfully deleted
        }

    }
}
