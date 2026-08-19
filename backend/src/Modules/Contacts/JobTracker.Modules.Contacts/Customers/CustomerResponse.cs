namespace JobTracker.Modules.Contacts.Customers;

public sealed record CustomerResponse(
    Guid Id,
    string Name,
    string Email,
    string Phone,
    string City);
