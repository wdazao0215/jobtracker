using JobTracker.Common;
using JobTracker.Modules.Jobs.Application.Abstractions.Data;
using JobTracker.Modules.Jobs.Domain;
using JobTracker.Modules.Jobs.Infrastructure.Database;
using JobTracker.Modules.Jobs.Infrastructure.Outbox;
using JobTracker.Modules.Jobs.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace JobTracker.Modules.Jobs.Infrastructure;

public static class JobsModuleExtensions
{
    public static IServiceCollection AddJobsModule(this IServiceCollection services, string connectionString)
    {
        services.AddSingleton<InsertOutboxMessagesInterceptor>();

        services.AddDbContext<JobsDbContext>((serviceProvider, options) =>
            options
                .UseNpgsql(connectionString, npgsql =>
                    npgsql.MigrationsHistoryTable("__ef_migrations_history", "jobs"))
                .UseSnakeCaseNamingConvention()
                .AddInterceptors(serviceProvider.GetRequiredService<InsertOutboxMessagesInterceptor>()));

        services.AddScoped<IJobRepository, JobRepository>();
        services.AddScoped<IJobReadRepository, JobReadRepository>();

        // El DbContext ES la unidad de trabajo; la aplicacion solo ve la abstraccion.
        services.AddScoped<IUnitOfWork>(serviceProvider => serviceProvider.GetRequiredService<JobsDbContext>());

        services.AddScoped<ProcessOutboxMessagesJob>();

        return services;
    }
}

public static class JobsOutboxExtensions
{
    private const string EverySecondsCron = "*/15 * * * * *";

    /// <summary>
    /// ProcessOutboxMessagesJob es internal: el modulo expone el registro,
    /// no el tipo. La Api no necesita conocer los detalles del outbox.
    /// </summary>
    public static void AddOutboxProcessing()
    {
        Hangfire.RecurringJob.AddOrUpdate<Outbox.ProcessOutboxMessagesJob>(
            "process-outbox-messages",
            job => job.ExecuteAsync(CancellationToken.None),
            EverySecondsCron);
    }
}
