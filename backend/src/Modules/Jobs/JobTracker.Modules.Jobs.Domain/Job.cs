using JobTracker.Common;
using JobTracker.Modules.Jobs.Domain.Events;

namespace JobTracker.Modules.Jobs.Domain;

public sealed class Job : AggregateRoot
{
    public Guid OrganizationId { get; private set; }
    public Guid? AssigneeId { get; private set; }
    public Guid CustomerId { get; private set; }
    public JobStatus Status { get; private set; }
    public Address Address { get; private set; } = null!;
    public string Title { get; private set; } = null!;
    public string Description { get; private set; } = null!;
    public DateTime? ScheduledDate { get; private set; }
    public DateTime? StartedAt { get; private set; }
    public DateTime? CompletedAt { get; private set; }
    public DateTime? CancelledAt { get; private set; }
    public string? CancellationReason { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? UpdatedAt { get; private set; }


    private readonly List<JobPhoto> _photos = [];
    public IReadOnlyCollection<JobPhoto> Photos => _photos.AsReadOnly();
    private Job()
    {
    }
    private Job(Guid organizationId, Guid? assigneeId, Guid customerId, Address address, string title, string description)
    {
        OrganizationId = organizationId;
        AssigneeId = assigneeId;
        CustomerId = customerId;
        Status = JobStatus.Draft;
        Address = address;
        Title = title;
        Description = description;
        CreatedAt = DateTime.UtcNow;
        UpdatedAt = DateTime.UtcNow;
    }

    public static Result<Job> Create(string title, string description, Address address, Guid customerId, Guid organizationId, TimeProvider clock)
    {
        if (string.IsNullOrWhiteSpace(title))
            return Result.Failure<Job>(JobErrors.TitleRequired);

        if (string.IsNullOrWhiteSpace(description))
            return Result.Failure<Job>(JobErrors.DescriptionRequired);

        var job = new Job(organizationId, null, customerId, address, title, description);

        job.Raise(new JobCreatedDomainEvent(
            Guid.NewGuid(),
            clock.GetUtcNow().UtcDateTime,
            job.Id,
            organizationId,
            null));

        return Result.Success(job);
    }

    public Result Schedule(DateTime scheduledDate, Guid assigneeId, TimeProvider clock)
    {
        if (Status is JobStatus.Completed or JobStatus.Cancelled)
            return Result.Failure(JobErrors.AlreadyTerminal);

        if (Status != JobStatus.Draft)
            return Result.Failure(JobErrors.NotDraft);

        if (scheduledDate < clock.GetUtcNow().UtcDateTime)
            return Result.Failure(JobErrors.ScheduledDateInPast);

        ScheduledDate = scheduledDate;
        AssigneeId = assigneeId;
        Status = JobStatus.Scheduled;

        return Result.Success();
    }


    public Result Start(TimeProvider clock)
    {
        if (Status is JobStatus.Completed or JobStatus.Cancelled)
            return Result.Failure(JobErrors.AlreadyTerminal);

        if (Status != JobStatus.Scheduled)
            return Result.Failure(JobErrors.NotScheduled);

        Status = JobStatus.InProgress;
        StartedAt = clock.GetUtcNow().UtcDateTime;



        return Result.Success();
    }

    public Result Complete(TimeProvider clock)
    {
        if (Status is JobStatus.Completed or JobStatus.Cancelled)
            return Result.Failure(JobErrors.AlreadyTerminal);

        if (Status != JobStatus.InProgress)
            return Result.Failure(JobErrors.NotInProgress);

        Status = JobStatus.Completed;
        var now = clock.GetUtcNow().UtcDateTime;
        CompletedAt = now;

        Raise(new JobCompletedDomainEvent(
            Guid.NewGuid(),
            now,
            Id,
            now,
            OrganizationId,
            CustomerId));

        return Result.Success();
    }

    public Result Cancel(string reason, TimeProvider clock)
    {
        if (Status == JobStatus.Completed || Status == JobStatus.Cancelled)
            return Result.Failure(JobErrors.AlreadyTerminal);

        if (string.IsNullOrWhiteSpace(reason))
            return Result.Failure(JobErrors.CancellationReasonRequired);

        var now = clock.GetUtcNow().UtcDateTime;

        Status = JobStatus.Cancelled;
        CancelledAt = now;
        CancellationReason = reason.Trim();
        UpdatedAt = now;

        Raise(new JobCancelledDomainEvent(
            Guid.NewGuid(),
            now,
            Id,
            now,
            OrganizationId,
            reason));

        return Result.Success();
    }

    public Result AddPhoto(string url, DateTime capturedAt, string? caption)
    {
        var photoResult = JobPhoto.Create(url, capturedAt, caption);

        if (photoResult.IsFailure)
            return Result.Failure(photoResult.Error);

        _photos.Add(photoResult.Value);

        return Result.Success();
    }

}
