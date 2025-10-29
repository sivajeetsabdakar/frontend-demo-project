using InventoryManagement.Interfaces.Repositories;
using Microsoft.Extensions.Options;
using System.Net;
using System.Net.Mail;

namespace InventoryManagement.Implementation.Repositories
{
    public class NotificationRepository : INotificationRepository
    {
        private readonly ILogger<NotificationRepository> _logger;
        private readonly EmailSettings _emailSettings;

        public NotificationRepository(ILogger<NotificationRepository> logger, IOptions<EmailSettings> emailSettings)
        {
            _logger = logger;
            _emailSettings = emailSettings.Value; // Bind the configuration
        }

        public async Task SendEmailAsync(string message)
        {
            _logger.LogInformation("Starting to send email to {Recipient}.", _emailSettings.RecipientAddress);

            var smtpClient = new SmtpClient(_emailSettings.SmtpServer)
            {
                Port = _emailSettings.Port,
                Credentials = new NetworkCredential(_emailSettings.Username, _emailSettings.Password),
                EnableSsl = true,
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(_emailSettings.FromAddress),
                Subject = _emailSettings.Subject,
                Body = $"Your order has been placed successfully.\n\nStatus:\n{message}",
                IsBodyHtml = true,
            };
            mailMessage.To.Add(_emailSettings.RecipientAddress);

            try
            {
                _logger.LogInformation("Sending email with subject: {Subject}.", mailMessage.Subject);

                await smtpClient.SendMailAsync(mailMessage);

                _logger.LogInformation("Email sent successfully to {Recipient}.", _emailSettings.RecipientAddress);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send email to {Recipient}.", _emailSettings.RecipientAddress);
            }
        }
    }
}
