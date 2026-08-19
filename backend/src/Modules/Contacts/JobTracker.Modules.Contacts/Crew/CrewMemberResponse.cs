namespace JobTracker.Modules.Contacts.Crew;

public sealed record CrewMemberResponse(
    Guid Id,
    string Name,
    string Role,
    string Email);
