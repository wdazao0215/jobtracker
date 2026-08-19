using JobTracker.Modules.Jobs.Domain;

namespace JobTracker.Modules.Jobs.Application.Jobs.Search;

public sealed record JobPhotoResponse(
    Guid Id,
    string Url,
    DateTime CapturedAt,
    string? Caption
);

public sealed record JobResponse(
    Guid Id,
    string Title,
    string Description,
    JobStatus Status,
    DateTime? ScheduledDate,
    Guid? AssigneeId,
    Guid CustomerId,
    string Street,
    string City,
    string State,
    string ZipCode,
    double Latitude,
    double Longitude,
    DateTime? CancelledAt,
    string? CancellationReason,
    IReadOnlyList<JobPhotoResponse> Photos,
    int PhotoCount
);
