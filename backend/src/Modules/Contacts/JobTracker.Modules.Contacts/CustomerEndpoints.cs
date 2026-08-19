using JobTracker.Modules.Contacts.Crew;
using JobTracker.Modules.Contacts.Customers;
using JobTracker.Modules.Contacts.Database;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;

namespace JobTracker.Modules.Contacts;

public static class CustomerEndpoints
{
    public static IEndpointRouteBuilder MapCustomerEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/customers", async (
            Guid organizationId,
            ContactsDbContext dbContext,
            CancellationToken cancellationToken) =>
        {
            var customers = await dbContext.Customers
                .AsNoTracking()
                .Where(customer => customer.OrganizationId == organizationId)
                .OrderBy(customer => customer.Name)
                .Select(customer => new CustomerResponse(
                    customer.Id,
                    customer.Name,
                    customer.Email,
                    customer.Phone,
                    customer.City))
                .ToListAsync(cancellationToken);

            return Results.Ok(customers);
        })
        .WithName("SearchCustomers")
        .WithTags("Contacts");

        app.MapGet("/api/crew", async (
            Guid organizationId,
            ContactsDbContext dbContext,
            CancellationToken cancellationToken) =>
        {
            var crew = await dbContext.CrewMembers
                .AsNoTracking()
                .Where(member => member.OrganizationId == organizationId)
                .OrderBy(member => member.Name)
                .Select(member => new CrewMemberResponse(
                    member.Id,
                    member.Name,
                    member.Role,
                    member.Email))
                .ToListAsync(cancellationToken);

            return Results.Ok(crew);
        })
        .WithName("SearchCrewMembers")
        .WithTags("Contacts");

        return app;
    }
}
