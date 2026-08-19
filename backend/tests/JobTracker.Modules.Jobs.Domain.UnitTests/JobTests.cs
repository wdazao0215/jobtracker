using FluentAssertions;
using Microsoft.Extensions.Time.Testing;
using JobTracker.Modules.Jobs.Domain;
using JobTracker.Modules.Jobs.Domain.Events;

namespace JobTracker.Modules.Jobs.Domain.UnitTests;

public class JobTests
{
    private readonly FakeTimeProvider _clock = new(DateTimeOffset.Parse("2026-01-01T00:00:00Z"));

    private Job CreateDraftJob() =>
        Job.Create("Roof repair", "Replace shingles",
            Address.Create("1 Main St", "Austin", "TX", "78701", 30.26, -97.74).Value,
            Guid.NewGuid(), Guid.NewGuid(), _clock).Value;

    private Job CreateScheduledJob()
    {
        var job = CreateDraftJob();
        job.Schedule(_clock.GetUtcNow().UtcDateTime.AddDays(1), Guid.NewGuid(), _clock);
        return job;
    }

    private Job CreateCompletedJob()
    {
        var job = CreateScheduledJob();
        job.Start(_clock);
        job.Complete(_clock);
        return job;
    }


    [Fact]
    public void Schedule_Should_ReturnFailure_When_DateIsInThePast()
    {
        // Arrange
        var job = CreateDraftJob();
        var pastDate = _clock.GetUtcNow().UtcDateTime.AddDays(-1);

        // Act
        var result = job.Schedule(pastDate, Guid.NewGuid(), _clock);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(JobErrors.ScheduledDateInPast);
    }

    [Fact]
    public void Create_Should_StartInDraftStatus()
    {
        // Act
        var job = CreateDraftJob();

        // Assert
        job.Status.Should().Be(JobStatus.Draft);
    }

    [Fact]
    public void Create_Should_RaiseJobCreatedDomainEvent()
    {
        // Act
        var job = CreateDraftJob();

        // Assert
        job.DomainEvents.Should().ContainSingle(e => e is JobCreatedDomainEvent);
    }

    [Fact]
    public void Schedule_Should_SetAssigneeAndDate_When_JobIsDraft()
    {
        // Arrange
        var job = CreateDraftJob();
        var futureDate = _clock.GetUtcNow().UtcDateTime.AddDays(1);
        var assigneeId = Guid.NewGuid();

        // Act
        var result = job.Schedule(futureDate, assigneeId, _clock);

        // Assert
        result.IsFailure.Should().BeFalse();
        job.ScheduledDate.Should().Be(futureDate);
        job.AssigneeId.Should().Be(assigneeId);
    }

    [Fact]
    public void Start_Should_ReturnFailure_When_JobIsNotScheduled()
    {
        // Arrange
        var job = CreateDraftJob();

        // Act
        var result = job.Start(_clock);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(JobErrors.NotScheduled);
    }

    [Fact]
    public void Complete_Should_ReturnFailure_When_JobIsNotInProgress()
    {
        // Arrange
        var job = CreateDraftJob();

        // Act
        var result = job.Complete(_clock);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(JobErrors.NotInProgress);
    }

    [Fact]
    public void Complete_Should_RaiseJobCompletedDomainEvent()
    {
        // Arrange
        var job = CreateScheduledJob();
        job.Start(_clock);

        // Act
        var result = job.Complete(_clock);

        // Assert
        result.IsFailure.Should().BeFalse();
        job.DomainEvents.Should().ContainSingle(e => e is JobCompletedDomainEvent);
    }

    [Fact]
    public void Schedule_Should_ReturnFailure_When_JobIsAlreadyCompleted()
    {
        // Arrange
        var job = CreateCompletedJob();

        // Act
        var result = job.Schedule(_clock.GetUtcNow().UtcDateTime.AddDays(1), Guid.NewGuid(), _clock);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(JobErrors.AlreadyTerminal);
    }


    [Fact]
    public void AddPhoto_Should_ReturnFailure_When_UrlIsEmpty()
    {
        // Arrange
        var job = CreateDraftJob();

        // Act
        var result = job.AddPhoto("", _clock.GetUtcNow().UtcDateTime, null);

        // Assert
        result.Error.Should().Be(JobPhotoErrors.UrlRequired);
        result.IsFailure.Should().BeTrue();
    }
}
