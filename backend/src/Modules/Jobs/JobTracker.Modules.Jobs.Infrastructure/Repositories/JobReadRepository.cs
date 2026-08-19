using JobTracker.Modules.Jobs.Application.Abstractions.Data;
using JobTracker.Modules.Jobs.Application.Jobs.Search;
using JobTracker.Modules.Jobs.Domain;
using JobTracker.Modules.Jobs.Infrastructure.Database;
using Microsoft.EntityFrameworkCore;

namespace JobTracker.Modules.Jobs.Infrastructure.Repositories;

internal sealed partial class JobReadRepository : IJobReadRepository
{
    private readonly JobsDbContext _dbContext;

    public JobReadRepository(JobsDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedList<JobResponse>> SearchAsync(
        Guid organizationId,
        string? searchTerm,
        JobStatus[]? statuses,
        DateTime? from,
        DateTime? to,
        Guid? assigneeId,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        // El aislamiento por tenant va primero y nunca es opcional.
        IQueryable<Job> query = _dbContext.Jobs
            .AsNoTracking()
            .Where(job => job.OrganizationId == organizationId);

        query = ApplyFilters(query, searchTerm, statuses, from, to, assigneeId);

        var totalCount = await query.CountAsync(cancellationToken);

        // Proyeccion directa a DTO: nunca se materializa el aggregate.
        var items = await query
            .OrderByDescending(job => job.CreatedAt)
            .ThenByDescending(job => job.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(job => new JobResponse(
                job.Id,
                job.Title,
                job.Description,
                job.Status,
                job.ScheduledDate,
                job.AssigneeId,
                job.CustomerId,
                job.Address.Street,
                job.Address.City,
                job.Address.State,
                job.Address.ZipCode,
                job.Address.Latitude,
                job.Address.Longitude,
                job.CancelledAt,
                job.CancellationReason,
                job.Photos
                    .Select(photo => new JobPhotoResponse(
                        photo.Id,
                        photo.Url,
                        photo.CapturedAt,
                        photo.Caption))
                    .ToList(),
                job.Photos.Count))
            .ToListAsync(cancellationToken);

        return new PagedList<JobResponse>(items, page, pageSize, totalCount);
    }
}
