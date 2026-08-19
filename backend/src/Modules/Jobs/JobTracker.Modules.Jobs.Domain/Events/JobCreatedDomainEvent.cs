using JobTracker.Common;

namespace JobTracker.Modules.Jobs.Domain.Events;

public sealed record JobCreatedDomainEvent(
    Guid Id,
    DateTime OccurredOnUtc,
    Guid JobId,
    Guid OrganizationId, 
    Guid? AssigneeId) : IDomainEvent;