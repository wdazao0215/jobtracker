using JobTracker.Modules.Contacts.Database;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace JobTracker.Modules.Contacts;

public static class ContactsModuleExtensions
{
    public static IServiceCollection AddContactsModule(
        this IServiceCollection services,
        string connectionString)
    {
        services.AddDbContext<ContactsDbContext>(options =>
            options
                .UseNpgsql(connectionString, npgsql =>
                    npgsql.MigrationsHistoryTable("__ef_migrations_history", "contacts"))
                .UseSnakeCaseNamingConvention());

        return services;
    }
}
