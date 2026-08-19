using JobTracker.Modules.Jobs.Application.Abstractions.Messaging;
using JobTracker.Modules.Jobs.Domain;

namespace JobTracker.Modules.Jobs.Application.Jobs.Search;
public sealed record SearchJobsQuery(
    Guid OrganizationId,
    string? SearchTerm,
    JobStatus[]? Statuses,
    DateTime? From,
    DateTime? To,
    Guid? AssigneeId,
    int Page = 1,
    int PageSize = 20) : IQuery<PagedList<JobResponse>>;
