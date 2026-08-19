using JobTracker.Common;
using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;
using JobTracker.Modules.Jobs.Domain;

namespace JobTracker.Modules.Jobs.Application.Jobs.Complete;

internal sealed class CompleteJobCommandHandler(IJobRepository jobRepository, IUnitOfWork unitOfWork, TimeProvider clock) : ICommandHandler<CompleteJobCommand>
{
    private readonly IJobRepository _jobRepository = jobRepository;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;
    private readonly TimeProvider _clock = clock;

    public async Task<Result> Handle(CompleteJobCommand request, CancellationToken cancellationToken)
    {
        var job = await _jobRepository.GetByIdAsync(request.JobId, cancellationToken);

        if (job is null)
            return Result.Failure(JobErrors.NotFound);

        var result = job.Complete(_clock);

        if (result.IsFailure)
            return result;

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
