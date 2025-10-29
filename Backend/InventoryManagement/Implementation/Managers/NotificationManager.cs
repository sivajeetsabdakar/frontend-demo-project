using InventoryManagement.Interfaces.Managers;
using InventoryManagement.Interfaces.Repositories;

namespace InventoryManagement.Implementation
{
    public class NotificationManager : INotificationManager
    {
        private readonly INotificationRepository _notificationRepository;
        private readonly ILogger<NotificationManager> _logger; 

        public NotificationManager(INotificationRepository notificationRepository, ILogger<NotificationManager> logger)
        {
            _notificationRepository = notificationRepository;
            _logger = logger;
        }

        public async Task SendNotificationAsync(string message)
        {
            _logger.LogInformation("Starting to send notification with message: {Message}.", message);

            try
            {
                await _notificationRepository.SendEmailAsync(message);
                _logger.LogInformation("Notification sent successfully.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send notification.");
            }
        }
    }
}
