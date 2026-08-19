using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;

namespace JobTracker.Modules.Jobs.Application.Jobs.AddPhoto;

public sealed record AddJobPhotoCommand(
    Guid JobId,
    string Url,
    DateTime CapturedAt,
    string? Caption) : ICommand;
