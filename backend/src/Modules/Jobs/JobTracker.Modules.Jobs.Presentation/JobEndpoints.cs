using JobTracker.Modules.Jobs.Application.Jobs.AddPhoto;
using JobTracker.Modules.Jobs.Application.Jobs.Cancel;
using JobTracker.Modules.Jobs.Application.Jobs.Complete;
using JobTracker.Modules.Jobs.Application.Jobs.Create;
using JobTracker.Modules.Jobs.Application.Jobs.Schedule;
using JobTracker.Modules.Jobs.Application.Jobs.Search;
using JobTracker.Modules.Jobs.Application.Jobs.Start;
using JobTracker.Modules.Jobs.Domain;
using MediatR;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;

namespace JobTracker.Modules.Jobs.Presentation;

public static class JobEndpoints
{
    public static IEndpointRouteBuilder MapJobEndpoints(this IEndpointRouteBuilder app)
    {
        var jobs = app.MapGroup("/api/jobs").WithTags("Jobs");

        jobs.MapPost("/", async (CreateJobCommand command, ISender sender, CancellationToken cancellationToken) =>
        {
            var result = await sender.Send(command, cancellationToken);

            return result.IsSuccess
                ? Results.Created($"/api/jobs/{result.Value}", new { id = result.Value })
                : result.ToProblemDetails();
        })
        .WithName("CreateJob");

        jobs.MapPost("/{jobId:guid}/schedule", async (
            Guid jobId,
            ScheduleJobRequest request,
            ISender sender,
            CancellationToken cancellationToken) =>
        {
            var command = new ScheduleJobCommand(
                jobId,
                request.ScheduledDate,
                request.AssigneeId);

            var result = await sender.Send(command, cancellationToken);

            return result.IsSuccess
                ? Results.NoContent()
                : result.ToProblemDetails();
        })
        .WithName("ScheduleJob");

        jobs.MapPost("/{jobId:guid}/start", async (
            Guid jobId,
            ISender sender,
            CancellationToken cancellationToken) =>
        {
            var result = await sender.Send(new StartJobCommand(jobId), cancellationToken);

            return result.IsSuccess
                ? Results.NoContent()
                : result.ToProblemDetails();
        })
        .WithName("StartJob");

        jobs.MapPost("/{jobId:guid}/complete", async (Guid jobId, ISender sender, CancellationToken cancellationToken) =>
        {
            var result = await sender.Send(new CompleteJobCommand(jobId), cancellationToken);

            return result.IsSuccess
                ? Results.NoContent()
                : result.ToProblemDetails();
        })
        .WithName("CompleteJob");

        jobs.MapPost("/{jobId:guid}/cancel", async (
            Guid jobId,
            CancelJobRequest request,
            ISender sender,
            CancellationToken cancellationToken) =>
        {
            var result = await sender.Send(
                new CancelJobCommand(jobId, request.Reason),
                cancellationToken);

            return result.IsSuccess
                ? Results.NoContent()
                : result.ToProblemDetails();
        })
        .WithName("CancelJob");

        jobs.MapPost("/{jobId:guid}/photos", async (
            Guid jobId,
            AddJobPhotoRequest request,
            ISender sender,
            CancellationToken cancellationToken) =>
        {
            var command = new AddJobPhotoCommand(
                jobId,
                request.Url,
                request.CapturedAt ?? DateTime.UtcNow,
                request.Caption);

            var result = await sender.Send(command, cancellationToken);

            return result.IsSuccess
                ? Results.NoContent()
                : result.ToProblemDetails();
        })
        .WithName("AddJobPhoto");

        jobs.MapGet("/", async (
            Guid organizationId,
            ISender sender,
            CancellationToken cancellationToken,
            string? searchTerm = null,
            JobStatus? status = null,
            DateTime? from = null,
            DateTime? to = null,
            Guid? assigneeId = null,
            int page = 1,
            int pageSize = 20) =>
        {
            var query = new SearchJobsQuery(
                organizationId,
                searchTerm,
                status is null ? null : [status.Value],
                from,
                to,
                assigneeId,
                page,
                pageSize);

            var result = await sender.Send(query, cancellationToken);

            return result.IsSuccess
                ? Results.Ok(result.Value)
                : result.ToProblemDetails();
        })
        .WithName("SearchJobs");

        return app;
    }
}

public sealed record ScheduleJobRequest(DateTime ScheduledDate, Guid AssigneeId);

public sealed record CancelJobRequest(string Reason);

public sealed record AddJobPhotoRequest(string Url, DateTime? CapturedAt, string? Caption);
