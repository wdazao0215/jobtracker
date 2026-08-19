using System.Reflection;
using FluentAssertions;
using JobTracker.Modules.Billing;
using JobTracker.Modules.Jobs.Application.Jobs.Create;
using JobTracker.Modules.Jobs.Domain;
using JobTracker.Modules.Jobs.Infrastructure;
using JobTracker.Modules.Jobs.IntegrationEvents;
using NetArchTest.Rules;

namespace JobTracker.ArchitectureTests;

public class LayerDependencyTests
{
    private static readonly Assembly DomainAssembly = typeof(Job).Assembly;
    private static readonly Assembly ApplicationAssembly = typeof(CreateJobCommand).Assembly;
    private static readonly Assembly InfrastructureAssembly = typeof(JobsModuleExtensions).Assembly;
    private static readonly Assembly IntegrationEventsAssembly = typeof(JobCompletedIntegrationEvent).Assembly;
    private static readonly Assembly BillingAssembly = typeof(BillingModuleExtensions).Assembly;

    [Fact]
    public void Domain_Should_NotDependOn_Application()
    {
        var result = Types.InAssembly(DomainAssembly)
            .ShouldNot()
            .HaveDependencyOn(ApplicationAssembly.GetName().Name)
            .GetResult();

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public void Domain_Should_NotDependOn_Infrastructure()
    {
        var result = Types.InAssembly(DomainAssembly)
            .ShouldNot()
            .HaveDependencyOn(InfrastructureAssembly.GetName().Name)
            .GetResult();

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public void Domain_Should_NotDependOn_EntityFrameworkCore()
    {
        var result = Types.InAssembly(DomainAssembly)
            .ShouldNot()
            .HaveDependencyOn("Microsoft.EntityFrameworkCore")
            .GetResult();

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public void Application_Should_NotDependOn_Infrastructure()
    {
        var result = Types.InAssembly(ApplicationAssembly)
            .ShouldNot()
            .HaveDependencyOn(InfrastructureAssembly.GetName().Name)
            .GetResult();

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public void Application_Should_NotDependOn_AspNetCore()
    {
        var result = Types.InAssembly(ApplicationAssembly)
            .ShouldNot()
            .HaveDependencyOn("Microsoft.AspNetCore")
            .GetResult();

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public void IntegrationEvents_Should_NotDependOn_AnyModuleProject()
    {
        var result = Types.InAssembly(IntegrationEventsAssembly)
            .ShouldNot()
            .HaveDependencyOnAny(
                DomainAssembly.GetName().Name,
                ApplicationAssembly.GetName().Name,
                InfrastructureAssembly.GetName().Name)
            .GetResult();

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public void Billing_Should_OnlyReachJobs_ThroughIntegrationEvents()
    {
        var result = Types.InAssembly(BillingAssembly)
            .ShouldNot()
            .HaveDependencyOnAny(
                DomainAssembly.GetName().Name,
                ApplicationAssembly.GetName().Name,
                InfrastructureAssembly.GetName().Name)
            .GetResult();

        result.IsSuccessful.Should().BeTrue();
    }
}
