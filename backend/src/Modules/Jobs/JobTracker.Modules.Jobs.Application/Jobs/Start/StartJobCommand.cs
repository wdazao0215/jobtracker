using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;

namespace JobTracker.Modules.Jobs.Application.Jobs.Start;

public sealed record StartJobCommand(Guid JobId) : ICommand;
