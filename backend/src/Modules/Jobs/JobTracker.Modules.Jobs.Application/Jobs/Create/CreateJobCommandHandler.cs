using JobTracker.Common;
using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;
using JobTracker.Modules.Jobs.Domain;

namespace JobTracker.Modules.Jobs.Application.Jobs.Create;

internal sealed class CreateJobCommandHandler : ICommandHandler<CreateJobCommand, Guid>
{
    private readonly IJobRepository _jobRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _clock;

    public CreateJobCommandHandler(IJobRepository jobRepository, IUnitOfWork unitOfWork, TimeProvider clock)
    {
        _jobRepository = jobRepository;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task<Result<Guid>> Handle(CreateJobCommand request, CancellationToken cancellationToken)
    {
        var addressResult = Address.Create(
            request.Street,
            request.City,
            request.State,
            request.ZipCode,
            request.Latitude,
            request.Longitude);

        if (addressResult.IsFailure)
            return Result.Failure<Guid>(addressResult.Error);

        var jobResult = Job.Create(
            request.Title,
            request.Description,
            addressResult.Value,
            request.CustomerId,
            request.OrganizationId,
            _clock);

        if (jobResult.IsFailure)
            return Result.Failure<Guid>(jobResult.Error);

        var job = jobResult.Value;

        await _jobRepository.AddAsync(job, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(job.Id);
    }
}
