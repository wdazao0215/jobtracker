
using JobTracker.Common;
using JobTracker.Modules.Jobs.Application.Abstractions.Data;
using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;

namespace JobTracker.Modules.Jobs.Application.Jobs.Search;

internal sealed class SearchJobsQueryHandler : IQueryHandler<SearchJobsQuery, PagedList<JobResponse>>
{
    private readonly IJobReadRepository _jobReadRepository;

    public SearchJobsQueryHandler(IJobReadRepository jobReadRepository)
    {
        _jobReadRepository = jobReadRepository;
    }

    public async Task<Result<PagedList<JobResponse>>> Handle(SearchJobsQuery request, CancellationToken cancellationToken)
    {
        var jobs = await _jobReadRepository.SearchAsync(
            request.OrganizationId,
            request.SearchTerm,
            request.Statuses,
            request.From,
            request.To,
            request.AssigneeId,
            request.Page,
            request.PageSize,
            cancellationToken);

        return Result.Success(jobs);
    }

}