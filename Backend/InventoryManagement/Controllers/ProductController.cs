using InventoryManagement.Interfaces.Managers;
using InventoryManagement.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InventoryManagement.Controllers
{
    [ApiController]
    [Route("api/products")]
    [Authorize]
    public class ProductController : ControllerBase
    {
        private readonly IProductManager _productManager;
        private readonly ILogger<ProductController> _logger;

        public ProductController(IProductManager productManager, ILogger<ProductController> logger)
        {
            _productManager = productManager;
            _logger = logger;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAllProducts()
        {
            _logger.LogInformation("Received request to get all products.");

            try
            {
                var products = await _productManager.GetAllAsync();
                _logger.LogInformation("Successfully retrieved {ProductCount} products.", products?.Count());
                return Ok(products);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while retrieving products.");
                return StatusCode(500, "An error occurred while retrieving products.");
            }
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AddProduct(Product product)
        {
            _logger.LogInformation("Received request to add a new product: {ProductName}.", product.Name);

            try
            {
                await _productManager.AddAsync(product);
                _logger.LogInformation("Product with ID {ProductId} added successfully.", product.Id);
                return Ok(product.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while adding the product.");
                return StatusCode(500, "An error occurred while adding the product.");
            }
        }

        [HttpPut("update/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateProduct(int id, [FromBody] Product updatedProduct)
        {
            _logger.LogInformation("Received request to update product with ID {ProductId}.", id);

            try
            {
                await _productManager.UpdateAsync(updatedProduct);
                _logger.LogInformation("Product with ID {ProductId} updated successfully.", id);
                return Ok(updatedProduct);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while updating product with ID {ProductId}.", id);
                return StatusCode(500, "An error occurred while updating the product.");
            }
        }

        [HttpDelete("delete/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            _logger.LogInformation("Received request to delete product with ID {ProductId}.", id);

            try
            {
                bool isDeleted = await _productManager.DeleteAsync(id);

                if (isDeleted)
                {
                    _logger.LogInformation("Product with ID {ProductId} deleted successfully.", id);
                    return NoContent();
                }
                else
                {
                    _logger.LogWarning("Product with ID {ProductId} not found for deletion.", id);
                    return NotFound("Product not found.");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while deleting product with ID {ProductId}.", id);
                return StatusCode(500, "An error occurred while deleting the product.");
            }
        }
    }
}
