namespace InventoryManagement.Interfaces.Managers
{
    public interface INotificationManager
    {
        Task SendNotificationAsync(string message);
    }
}
