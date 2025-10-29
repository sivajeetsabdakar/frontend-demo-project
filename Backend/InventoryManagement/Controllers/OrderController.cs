using InventoryManagement.Interfaces.Managers;
using InventoryManagement.Models;
using Microsoft.AspNetCore.Mvc;

namespace InventoryManagement.Controllers
{
    [ApiController]
    [Route("api/orders")]
    public class OrderController : ControllerBase
    {
        private readonly IOrderManager _orderManager;
        private readonly ILogger<OrderController> _logger; 

        public OrderController(IOrderManager orderManager, ILogger<OrderController> logger)
        {
            _orderManager = orderManager;
            _logger = logger;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllOrders()
        {
            _logger.LogInformation("Received request to get all orders.");

            try
            {
                var products = await _orderManager.GetAllAsync();
                _logger.LogInformation("Successfully retrieved {OrderCount} orders.", products?.Count());
                return Ok(products);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while retrieving orders.");
                return StatusCode(500, "An error occurred while retrieving orders.");
            }
        }

        [HttpPost]
        public async Task<IActionResult> PlaceOrder(List<OrderItem> orderItems)
        {
            _logger.LogInformation("Received request to place an order with {ItemCount} items.", orderItems.Count);

            try 
            {
                var order = await _orderManager.PlaceOrderAsync(orderItems);
                _logger.LogInformation("Order placed successfully with ID {OrderId}.", order.Id);
                return Ok(order);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while placing the order.");
                return StatusCode(500, "An error occurred while processing your order.");
            }
        }

        [HttpDelete("cancel/{id}")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            _logger.LogInformation("Received request to cancel order with ID {OrderId}.", id);

            try
            {
                var result = await _orderManager.CancelOrderAsync(id);
                if (result.Success)
                {
                    _logger.LogInformation("Order with ID {OrderId} canceled successfully.", id);
                    return Ok(result);
                }
                else
                {
                    _logger.LogWarning("Failed to cancel order with ID {OrderId}: {Message}", id, result.Message);
                    return BadRequest(result.Message);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while canceling the order with ID {OrderId}.", id);
                return StatusCode(500, "An error occurred while processing your request.");
            }
        }
    }
}
