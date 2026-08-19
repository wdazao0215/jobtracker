using System.Reflection;
using FluentValidation;
using JobTracker.Modules.Jobs.Application.Abstractions.Behaviors;
using JobTracker.Modules.Jobs.Application.Jobs.Create;
using Microsoft.Extensions.DependencyInjection;

namespace JobTracker.Modules.Jobs.Application;

public static class JobsApplicationExtensions
{
    /// <summary>
    /// Registra MediatR, los validators y el pipeline de validacion.
    /// El behavior y los handlers siguen siendo internal: la Api no los ve.
    /// </summary>
    public static IServiceCollection AddJobsApplication(
        this IServiceCollection services,
        params Assembly[] additionalAssemblies)
    {
        var applicationAssembly = typeof(CreateJobCommand).Assembly;

        services.AddMediatR(configuration =>
        {
            configuration.RegisterServicesFromAssemblies([applicationAssembly, .. additionalAssemblies]);
            configuration.AddOpenBehavior(typeof(ValidationPipelineBehavior<,>));
        });

        services.AddValidatorsFromAssembly(applicationAssembly, includeInternalTypes: true);

        return services;
    }
}
