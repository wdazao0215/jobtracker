using System.Text.Json.Serialization;
using Hangfire;
using Hangfire.PostgreSql;
using JobTracker.Api;
using JobTracker.Modules.Billing;
using JobTracker.Modules.Jobs.Application;
using JobTracker.Modules.Jobs.Infrastructure;
using JobTracker.Modules.Jobs.Presentation;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Database")
    ?? throw new InvalidOperationException("Missing connection string 'Database'.");

builder.Services.AddSingleton(TimeProvider.System);

builder.Services.AddJobsModule(connectionString);
builder.Services.AddBillingModule(connectionString);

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

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseHangfireDashboard();
}

app.MapJobEndpoints();

JobsOutboxExtensions.AddOutboxProcessing();

app.Run();
