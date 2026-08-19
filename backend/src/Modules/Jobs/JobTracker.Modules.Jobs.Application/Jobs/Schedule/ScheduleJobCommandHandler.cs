using JobTracker.Common;
using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;
using JobTracker.Modules.Jobs.Domain;

namespace JobTracker.Modules.Jobs.Application.Jobs.Schedule;

internal sealed class ScheduleJobCommandHandler : ICommandHandler<ScheduleJobCommand>
{
    private readonly IJobRepository _jobRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _clock;

    public ScheduleJobCommandHandler(
        IJobRepository jobRepository,
        IUnitOfWork unitOfWork,
        TimeProvider clock)
    {
        _jobRepository = jobRepository;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task<Result> Handle(
        ScheduleJobCommand request,
        CancellationToken cancellationToken)
    {
        var job = await _jobRepository.GetByIdAsync(request.JobId, cancellationToken);

        if (job is null)
        {
            return Result.Failure(JobErrors.NotFound);
        }

        var result = job.Schedule(request.ScheduledDate, request.AssigneeId, _clock);

        if (result.IsFailure)
        {
            return result;
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
