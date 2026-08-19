using FluentAssertions;
using JobTracker.Common;
using JobTracker.Modules.Jobs.Application.Jobs.Create;
using JobTracker.Modules.Jobs.Domain;
using JobTracker.Modules.Jobs.Domain.Events;
using Microsoft.Extensions.Time.Testing;
using Moq;

namespace JobTracker.Modules.Jobs.Application.UnitTests;

public class CreateJobCommandHandlerTests
{
    private readonly Mock<IJobRepository> _jobRepository = new();
    private readonly Mock<IUnitOfWork> _unitOfWork = new();
    private readonly FakeTimeProvider _clock = new(DateTimeOffset.Parse("2026-01-01T00:00:00Z"));
    private readonly CreateJobCommandHandler _handler;

    public CreateJobCommandHandlerTests()
    {
        _handler = new CreateJobCommandHandler(
            _jobRepository.Object,
            _unitOfWork.Object,
            _clock);
    }

    private static CreateJobCommand ValidCommand() => new(
        "Roof repair",
        "Replace shingles",
        "1 Main St",
        "Austin",
        "TX",
        "78701",
        30.26,
        -97.74,
        Guid.NewGuid(),
        Guid.NewGuid());

    [Fact]
    public async Task Handle_Should_ReturnJobId_When_CommandIsValid()
    {
        // Act
        var result = await _handler.Handle(ValidCommand(), CancellationToken.None);

        // Assert
        result.IsSuccess.Should().BeTrue();
        result.Value.Should().NotBe(Guid.Empty);
    }

    [Fact]
    public async Task Handle_Should_AddJobToRepository_When_CommandIsValid()
    {
        // Act
        await _handler.Handle(ValidCommand(), CancellationToken.None);

        // Assert
        _jobRepository.Verify(
            repository => repository.AddAsync(It.IsAny<Job>(), It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Handle_Should_CommitThroughUnitOfWork_When_CommandIsValid()
    {
        // Act
        await _handler.Handle(ValidCommand(), CancellationToken.None);

        // Assert
        _unitOfWork.Verify(
            unitOfWork => unitOfWork.SaveChangesAsync(It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Handle_Should_RaiseJobCreatedDomainEvent()
    {
        // Arrange
        Job? persisted = null;

        _jobRepository
            .Setup(repository => repository.AddAsync(It.IsAny<Job>(), It.IsAny<CancellationToken>()))
            .Callback<Job, CancellationToken>((job, _) => persisted = job);

        // Act
        await _handler.Handle(ValidCommand(), CancellationToken.None);

        // Assert
        persisted.Should().NotBeNull();
        persisted!.DomainEvents.Should().ContainSingle(domainEvent => domainEvent is JobCreatedDomainEvent);
    }

    [Fact]
    public async Task Handle_Should_StampEventWithInjectedClock()
    {
        // Arrange
        Job? persisted = null;

        _jobRepository
            .Setup(repository => repository.AddAsync(It.IsAny<Job>(), It.IsAny<CancellationToken>()))
            .Callback<Job, CancellationToken>((job, _) => persisted = job);

        // Act
        await _handler.Handle(ValidCommand(), CancellationToken.None);

        // Assert
        persisted!.DomainEvents.Single().OccurredOnUtc
            .Should().Be(_clock.GetUtcNow().UtcDateTime);
    }

    [Fact]
    public async Task Handle_Should_ReturnFailure_When_AddressIsInvalid()
    {
        // Arrange
        var command = ValidCommand() with { Latitude = 999 };

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(AddressErrors.LatitudeOutOfRange);
    }

    [Fact]
    public async Task Handle_Should_ReturnFailure_When_TitleIsEmpty()
    {
        // Arrange
        var command = ValidCommand() with { Title = "   " };

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(JobErrors.TitleRequired);
    }

    [Fact]
    public async Task Handle_Should_NotTouchPersistence_When_CommandIsInvalid()
    {
        // Arrange
        var command = ValidCommand() with { Latitude = 999 };

        // Act
        await _handler.Handle(command, CancellationToken.None);

        // Assert
        _jobRepository.Verify(
            repository => repository.AddAsync(It.IsAny<Job>(), It.IsAny<CancellationToken>()),
            Times.Never);

        _unitOfWork.Verify(
            unitOfWork => unitOfWork.SaveChangesAsync(It.IsAny<CancellationToken>()),
            Times.Never);
    }
}
