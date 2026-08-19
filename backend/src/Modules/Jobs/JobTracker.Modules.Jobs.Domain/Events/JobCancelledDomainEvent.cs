using JobTracker.Common;

namespace JobTracker.Modules.Jobs.Domain.Events;

public sealed record JobCancelledDomainEvent(
    Guid Id,
    DateTime OccurredOnUtc,
    Guid JobId,
    DateTime CancelledAt,
    Guid OrganizationId, 
    string Reason) : IDomainEvent;