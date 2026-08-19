
using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;

namespace JobTracker.Modules.Jobs.Application.Jobs.Complete;
public sealed record CompleteJobCommand(Guid JobId) : ICommand;