using JobTracker.Modules.Jobs.Domain;
using JobTracker.Modules.Jobs.Infrastructure.Database.Configurations;
using Microsoft.EntityFrameworkCore;
using NpgsqlTypes;

namespace JobTracker.Modules.Jobs.Infrastructure.Repositories;

internal sealed partial class JobReadRepository
{
    private static IQueryable<Job> ApplyFilters(
        IQueryable<Job> query,
        string? searchTerm,
        JobStatus[]? statuses,
        DateTime? from,
        DateTime? to,
        Guid? assigneeId)
    {
        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.Trim();

            query = query.Where(job =>
                EF.Property<NpgsqlTsVector>(job, JobConfiguration.SearchVectorProperty)
                    .Matches(EF.Functions.WebSearchToTsQuery("english", term)));
        }

        if (statuses is { Length: > 0 })
        {
            query = query.Where(job => statuses.Contains(job.Status));
        }

        if (from is not null)
        {
            query = query.Where(job => job.ScheduledDate >= from);
        }

        if (to is not null)
        {
            query = query.Where(job => job.ScheduledDate <= to);
        }

        if (assigneeId is not null)
        {
            query = query.Where(job => job.AssigneeId == assigneeId);
        }

        return query;
    }
}
