using JobTracker.Modules.Billing.Database;
using JobTracker.Modules.Billing.Notifications;
using JobTracker.Modules.Jobs.IntegrationEvents;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace JobTracker.Modules.Billing.Invoices;

internal sealed class GenerateInvoiceWhenJobCompletedHandler
    : INotificationHandler<JobCompletedIntegrationEvent>
{
    private readonly BillingDbContext _dbContext;
    private readonly IEmailService _emailService;
    private readonly TimeProvider _clock;
    private readonly ILogger<GenerateInvoiceWhenJobCompletedHandler> _logger;

    public GenerateInvoiceWhenJobCompletedHandler(
        BillingDbContext dbContext,
        IEmailService emailService,
        TimeProvider clock,
        ILogger<GenerateInvoiceWhenJobCompletedHandler> logger)
    {
        _dbContext = dbContext;
        _emailService = emailService;
        _clock = clock;
        _logger = logger;
    }

    public async Task Handle(JobCompletedIntegrationEvent notification, CancellationToken cancellationToken)
    {
        var idempotencyKey = IdempotencyKey.For(notification.JobId, notification.CompletedAt);

        var alreadyIssued = await _dbContext.Invoices
            .AnyAsync(invoice => invoice.IdempotencyKey == idempotencyKey, cancellationToken);

        if (alreadyIssued)
        {
            _logger.LogInformation(
                "Factura ya emitida para el job {JobId}; se omite la reentrega.",
                notification.JobId);

            return;
        }

        var invoice = new Invoice
        {
            Id = Guid.NewGuid(),
            JobId = notification.JobId,
            CustomerId = notification.CustomerId,
            OrganizationId = notification.OrganizationId,
            IssuedOnUtc = _clock.GetUtcNow().UtcDateTime,
            IdempotencyKey = idempotencyKey
        };

        _dbContext.Invoices.Add(invoice);

        try
        {
            await _dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            if (await ExistsAsync(idempotencyKey, cancellationToken))
            {
                _logger.LogInformation(
                    "Insercion concurrente detectada para el job {JobId}; la factura ya existe.",
                    notification.JobId);

                return;
            }

            throw;
        }

        await _emailService.SendInvoiceIssuedAsync(notification.CustomerId, invoice.Id, cancellationToken);
    }

    private Task<bool> ExistsAsync(string idempotencyKey, CancellationToken cancellationToken) =>
        _dbContext.Invoices
            .AsNoTracking()
            .AnyAsync(invoice => invoice.IdempotencyKey == idempotencyKey, cancellationToken);
}
