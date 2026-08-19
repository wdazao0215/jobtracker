using JobTracker.Modules.Jobs.Domain;
using Microsoft.EntityFrameworkCore;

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
            var pattern = $"%{searchTerm.Trim()}%";

            query = query.Where(job =>
                EF.Functions.ILike(job.Title, pattern) ||
                EF.Functions.ILike(job.Description, pattern));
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
