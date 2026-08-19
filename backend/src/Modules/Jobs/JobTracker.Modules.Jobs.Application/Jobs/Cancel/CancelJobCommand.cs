using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;

namespace JobTracker.Modules.Jobs.Application.Jobs.Cancel;

public sealed record CancelJobCommand(Guid JobId, string Reason) : ICommand;
