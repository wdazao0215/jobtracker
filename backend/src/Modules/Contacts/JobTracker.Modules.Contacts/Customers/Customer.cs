namespace JobTracker.Modules.Contacts.Customers;

public sealed class Customer
{
    public Guid Id { get; init; }
    public Guid OrganizationId { get; init; }
    public string Name { get; init; } = null!;
    public string Email { get; init; } = null!;
    public string Phone { get; init; } = null!;
    public string City { get; init; } = null!;
}
