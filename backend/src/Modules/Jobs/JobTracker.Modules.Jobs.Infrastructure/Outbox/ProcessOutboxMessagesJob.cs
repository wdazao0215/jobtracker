using System.Text.Json;
using JobTracker.Modules.Jobs.Infrastructure.Database;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace JobTracker.Modules.Jobs.Infrastructure.Outbox;

internal sealed class ProcessOutboxMessagesJob
{
    private const int BatchSize = 20;

    private readonly JobsDbContext _dbContext;
    private readonly IPublisher _publisher;
    private readonly TimeProvider _clock;
    private readonly ILogger<ProcessOutboxMessagesJob> _logger;

    public ProcessOutboxMessagesJob(
        JobsDbContext dbContext,
        IPublisher publisher,
        TimeProvider clock,
        ILogger<ProcessOutboxMessagesJob> logger)
    {
        _dbContext = dbContext;
        _publisher = publisher;
        _clock = clock;
        _logger = logger;
    }

    public async Task ExecuteAsync(CancellationToken cancellationToken = default)
    {
        var messages = await _dbContext
            .Set<OutboxMessage>()
            .Where(message => message.ProcessedOnUtc == null)
            .OrderBy(message => message.OccurredOnUtc)
            .Take(BatchSize)
            .ToListAsync(cancellationToken);

        if (messages.Count == 0)
        {
            return;
        }

        foreach (var message in messages)
        {
            // Un mensaje que falla no debe bloquear al resto del lote.
            try
            {
                var messageType = Type.GetType(message.Type);

                if (messageType is null)
                {
                    // Tipo desconocido: no tiene sentido reintentar, se descarta con traza.
                    message.Error = $"Unknown message type '{message.Type}'.";
                    message.ProcessedOnUtc = _clock.GetUtcNow().UtcDateTime;
                    continue;
                }

                if (JsonSerializer.Deserialize(message.Content, messageType) is not INotification domainEvent)
                {
                    message.Error = $"Message '{message.Id}' could not be deserialized.";
                    message.ProcessedOnUtc = _clock.GetUtcNow().UtcDateTime;
                    continue;
                }

                await _publisher.Publish(domainEvent, cancellationToken);

                message.ProcessedOnUtc = _clock.GetUtcNow().UtcDateTime;
            }
            catch (Exception exception)
            {
                _logger.LogError(exception, "Error processing outbox message {MessageId}", message.Id);

                // ProcessedOnUtc sigue null -> se reintenta en la siguiente pasada.
                message.Error = exception.Message;
            }
        }

        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
