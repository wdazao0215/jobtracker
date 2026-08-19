using MediatR;

namespace JobTracker.Modules.Jobs.IntegrationEvents;

public sealed record JobCompletedIntegrationEvent(
    Guid JobId,
    DateTime CompletedAt,
    Guid CustomerId,
    Guid OrganizationId) : INotification;
