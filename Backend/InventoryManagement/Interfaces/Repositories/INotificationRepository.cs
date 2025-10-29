using System.Threading.Tasks;

namespace InventoryManagement.Interfaces.Repositories
{
    public interface INotificationRepository
    {
        Task SendEmailAsync(string message);
    }
}
