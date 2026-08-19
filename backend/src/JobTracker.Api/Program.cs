using System.Text.Json.Serialization;
using Hangfire;
using Hangfire.PostgreSql;
using JobTracker.Api;
using JobTracker.Modules.Billing;
using JobTracker.Modules.Contacts;
using JobTracker.Modules.Contacts.Database;
using JobTracker.Modules.Jobs.Application;
using JobTracker.Modules.Jobs.Infrastructure;
using JobTracker.Modules.Jobs.Infrastructure.Database;
using JobTracker.Modules.Jobs.Presentation;
using JobTracker.Modules.Billing.Database;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Database")
    ?? throw new InvalidOperationException("Missing connection string 'Database'.");

builder.Services.AddSingleton(TimeProvider.System);

builder.Services.AddJobsModule(connectionString);
builder.Services.AddBillingModule(connectionString);
builder.Services.AddContactsModule(connectionString);

builder.Services.AddJobsApplication(
    typeof(JobsModuleExtensions).Assembly,
    typeof(BillingModuleExtensions).Assembly);

builder.Services.AddHangfire(configuration =>
    configuration.UsePostgreSqlStorage(options => options.UseNpgsqlConnection(connectionString)));
builder.Services.AddHangfireServer();

builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddExceptionHandler<ValidationExceptionHandler>();
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

var app = builder.Build();

if (builder.Configuration.GetValue<bool>("RunMigrationsOnStartup"))
{
    using var scope = app.Services.CreateScope();

    await scope.ServiceProvider.GetRequiredService<JobsDbContext>().Database.MigrateAsync();
    await scope.ServiceProvider.GetRequiredService<BillingDbContext>().Database.MigrateAsync();
    await scope.ServiceProvider.GetRequiredService<ContactsDbContext>().Database.MigrateAsync();
}

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseHangfireDashboard();
}

app.MapJobEndpoints();
app.MapCustomerEndpoints();

JobsOutboxExtensions.AddOutboxProcessing();

app.Run();
