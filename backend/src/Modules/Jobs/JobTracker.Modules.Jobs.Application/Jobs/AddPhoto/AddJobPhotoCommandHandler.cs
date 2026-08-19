using JobTracker.Common;
using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;
using JobTracker.Modules.Jobs.Domain;

namespace JobTracker.Modules.Jobs.Application.Jobs.AddPhoto;

internal sealed class AddJobPhotoCommandHandler : ICommandHandler<AddJobPhotoCommand>
{
    private readonly IJobRepository _jobRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AddJobPhotoCommandHandler(
        IJobRepository jobRepository,
        IUnitOfWork unitOfWork)
    {
        _jobRepository = jobRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(
        AddJobPhotoCommand request,
        CancellationToken cancellationToken)
    {
        var job = await _jobRepository.GetByIdAsync(request.JobId, cancellationToken);

        if (job is null)
        {
            return Result.Failure(JobErrors.NotFound);
        }

        var result = job.AddPhoto(request.Url, request.CapturedAt, request.Caption);

        if (result.IsFailure)
        {
            return result;
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
