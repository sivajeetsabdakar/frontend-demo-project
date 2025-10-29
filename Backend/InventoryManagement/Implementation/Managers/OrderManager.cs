using InventoryManagement.Interfaces.Managers;
using InventoryManagement.Interfaces.Repositories;
using InventoryManagement.MockData;
using InventoryManagement.Models;

namespace InventoryManagement.Implementations
{
    public class OrderManager : IOrderManager
    {
        private readonly INotificationManager _notificationService;
        private readonly IOrderRepository _orderRepository;
        private readonly ILogger<OrderManager> _logger;
        private readonly IProductRepository _productRepository;

        // Dictionary to hold locks for products to prevent concurrency issues
        private readonly Dictionary<int, SemaphoreSlim> _locks = new Dictionary<int, SemaphoreSlim>();

        public OrderManager(INotificationManager notificationService,
                            IOrderRepository orderRepository,
                            IProductRepository productRepository,
                            ILogger<OrderManager> logger)
        {
            _notificationService = notificationService;
            _orderRepository = orderRepository;
            _productRepository = productRepository;
            _logger = logger;
        }

        public async Task<IEnumerable<Order>> GetAllAsync()
        {
            _logger.LogInformation("Fetching all orders.");
            var orders = await _orderRepository.GetAllAsync();
            _logger.LogInformation("Fetched {OrderCount} orders.", orders?.Count());
            return orders;
        }

        public async Task<Order> PlaceOrderAsync(List<OrderItem> items)
        {
            _logger.LogInformation("Starting to place order with {ItemCount} items.", items.Count);

            if (items == null || items.Count == 0)
            {
                _logger.LogWarning("Order creation failed: Order must contain at least one item.");
                throw new ArgumentException("Order must contain at least one item.");
            }

            var maxOrderId = MockOrderData.MockOrders.Any() ? MockOrderData.MockOrders.Max(o => o.Id) : 0;
            var newOrderId = maxOrderId + 1;

            var order = new Order
            {
                Id = newOrderId,
                Items = items,
                Status = "Pending Fulfillment",
                CreatedDate = DateTime.UtcNow
            };

            foreach (var item in items)
            {
                var product = await _productRepository.GetByIdAsync(item.ProductId);

                if (product != null)
                {
                    // Acquire lock before checking and updating the product inventory
                    await LockProductAsync(product.Id);

                    try
                    {
                        if (product.StockQuantity < item.Quantity)
                        {
                            _logger.LogWarning("Order creation failed: Insufficient stock for product {ProductName}. Only {StockQuantity} left.", product.Name, product.StockQuantity);
                            throw new InvalidOperationException($"Insufficient stock for product {product.Name}. Only {product.StockQuantity} left.");
                        }

                        product.StockQuantity -= item.Quantity;
                        await _productRepository.UpdateAsync(product);
                    }
                    finally
                    {
                        // Release the lock after the product is updated
                        ReleaseLock(product.Id);
                    }
                }
                else
                {
                    _logger.LogWarning("Order creation failed: Product with ID {ProductId} not found.", item.ProductId);
                    throw new InvalidOperationException($"Product with ID {item.ProductId} not found.");
                }
            }

            try
            {
                await _orderRepository.CreateOrderAsync(order);
                _logger.LogInformation("Order with ID {OrderId} created and fulfilled successfully.", order.Id);

                await _notificationService.SendNotificationAsync("Order Fulfilled");
                _logger.LogInformation("Notification sent for order fulfillment.");

                return order;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while placing the order.");
                throw;
            }
        }

        public async Task<Response> CancelOrderAsync(int orderId)
        {
            _logger.LogInformation("Starting to cancel order with ID {OrderId}.", orderId);

            try
            {
                var order = await _orderRepository.GetOrderByIdAsync(orderId);

                if (order == null || order.Status == "Fulfilled")
                {
                    _logger.LogWarning("Order with ID {OrderId} cannot be canceled because it does not exist or has already been fulfilled.", orderId);
                    return new Response(false, "Order cannot be canceled because it does not exist or has already been fulfilled.");
                }

                foreach (var item in order.Items)
                {
                    var product = await _productRepository.GetByIdAsync(item.ProductId);
                    if (product != null)
                    {
                        product.StockQuantity += item.Quantity;
                        _logger.LogInformation("Restored {Quantity} of product {ProductName} to stock.", item.Quantity, product.Name);
                    }
                }

                await _orderRepository.RemoveOrderAsync(orderId);

                _logger.LogInformation("Order with ID {OrderId} canceled successfully.", orderId);
                return new Response(true, "Order canceled successfully.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while canceling order with ID {OrderId}.", orderId);
                throw;
            }
        }


        private async Task LockProductAsync(int productId)
        {
            // Check if the product has an existing lock
            if (!_locks.ContainsKey(productId))
            {
                _locks[productId] = new SemaphoreSlim(1, 1);
            }

            // Wait to acquire the lock for the specific product
            await _locks[productId].WaitAsync();
        }

        private void ReleaseLock(int productId)
        {
            if (_locks.ContainsKey(productId))
            {
                _locks[productId].Release();
            }
        }
    }
}
