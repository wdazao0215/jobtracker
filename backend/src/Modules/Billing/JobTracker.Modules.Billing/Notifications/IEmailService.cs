namespace JobTracker.Modules.Billing.Notifications;

public interface IEmailService
{
    Task SendInvoiceIssuedAsync(Guid customerId, Guid invoiceId, CancellationToken cancellationToken = default);
}
