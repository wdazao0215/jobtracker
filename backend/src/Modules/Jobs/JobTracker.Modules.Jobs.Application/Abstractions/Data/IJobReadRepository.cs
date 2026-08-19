

using JobTracker.Modules.Jobs.Application.Jobs.Search;
using JobTracker.Modules.Jobs.Domain;

namespace JobTracker.Modules.Jobs.Application.Abstractions.Data;

public interface IJobReadRepository
{
Task<PagedList<JobResponse>> SearchAsync(
    Guid organizationId,
    string? searchTerm,
    JobStatus[]? statuses,
    DateTime? from,
    DateTime? to,
    Guid? assigneeId,
    int page,
    int pageSize,
    CancellationToken cancellationToken = default);

}