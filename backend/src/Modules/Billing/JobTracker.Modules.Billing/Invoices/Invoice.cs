namespace JobTracker.Modules.Billing.Invoices;

public sealed class Invoice
{
    public Guid Id { get; init; }
    public Guid JobId { get; init; }
    public Guid CustomerId { get; init; }
    public Guid OrganizationId { get; init; }
    public DateTime IssuedOnUtc { get; init; }

    public string IdempotencyKey { get; init; } = null!;
}
