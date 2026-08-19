namespace JobTracker.Modules.Contacts.Crew;

public sealed class CrewMember
{
    public Guid Id { get; init; }
    public Guid OrganizationId { get; init; }
    public string Name { get; init; } = null!;
    public string Role { get; init; } = null!;
    public string Email { get; init; } = null!;
}
