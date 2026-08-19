using JobTracker.Modules.Jobs.Domain.Events;
using JobTracker.Modules.Jobs.IntegrationEvents;
using MediatR;

namespace JobTracker.Modules.Jobs.Infrastructure.Events;

internal sealed class JobCompletedDomainEventHandler : INotificationHandler<JobCompletedDomainEvent>
{
    private readonly IPublisher _publisher;

    public JobCompletedDomainEventHandler(IPublisher publisher)
    {
        _publisher = publisher;
    }

    public async Task Handle(JobCompletedDomainEvent notification, CancellationToken cancellationToken)
    {
        var integrationEvent = new JobCompletedIntegrationEvent(
            notification.JobId,
            notification.CompletedAt,
            notification.CustomerId,
            notification.OrganizationId);

        await _publisher.Publish(integrationEvent, cancellationToken);
    }
}
