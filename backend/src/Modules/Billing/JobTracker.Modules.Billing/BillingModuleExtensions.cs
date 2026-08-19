using JobTracker.Modules.Billing.Database;
using JobTracker.Modules.Billing.Notifications;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace JobTracker.Modules.Billing;

public static class BillingModuleExtensions
{
    public static IServiceCollection AddBillingModule(this IServiceCollection services, string connectionString)
    {
        services.AddDbContext<BillingDbContext>(options =>
            options
                .UseNpgsql(connectionString, npgsql =>
                    npgsql.MigrationsHistoryTable("__ef_migrations_history", "billing"))
                .UseSnakeCaseNamingConvention());

        services.AddScoped<IEmailService, LoggingEmailService>();

        return services;
    }
}
