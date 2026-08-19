using JobTracker.Common;

namespace JobTracker.Modules.Jobs.Domain.Events;

public sealed record JobCompletedDomainEvent(
    Guid Id,
    DateTime OccurredOnUtc,
    Guid JobId,
    DateTime CompletedAt,
    Guid OrganizationId, 
    Guid CustomerId) : IDomainEvent;