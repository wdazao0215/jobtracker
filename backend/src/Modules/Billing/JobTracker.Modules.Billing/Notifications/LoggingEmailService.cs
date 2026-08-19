using Microsoft.Extensions.Logging;

namespace JobTracker.Modules.Billing.Notifications;

internal sealed class LoggingEmailService : IEmailService
{
    private readonly ILogger<LoggingEmailService> _logger;

    public LoggingEmailService(ILogger<LoggingEmailService> logger)
    {
        _logger = logger;
    }

    public Task SendInvoiceIssuedAsync(Guid customerId, Guid invoiceId, CancellationToken cancellationToken = default)
    {
        _logger.LogInformation(
            "Email enviado al cliente {CustomerId}: factura {InvoiceId} emitida.",
            customerId,
            invoiceId);

        return Task.CompletedTask;
    }
}
