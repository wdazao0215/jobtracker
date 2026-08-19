using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;

namespace JobTracker.Modules.Jobs.Application.Jobs.Schedule;

public sealed record ScheduleJobCommand(
    Guid JobId,
    DateTime ScheduledDate,
    Guid AssigneeId) : ICommand;
