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

        return app;
    }
}
