using JobTracker.Modules.Billing.Invoices;
using Microsoft.EntityFrameworkCore;

namespace JobTracker.Modules.Billing.Database;

public sealed class BillingDbContext : DbContext
{
    public DbSet<Invoice> Invoices => Set<Invoice>();

    public BillingDbContext(DbContextOptions<BillingDbContext> options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("billing");

        var invoice = modelBuilder.Entity<Invoice>();

        invoice.ToTable("invoices");
        invoice.HasKey(i => i.Id);
        invoice.Property(i => i.IdempotencyKey).HasMaxLength(64).IsRequired();
        invoice.Property(i => i.IssuedOnUtc).IsRequired();

        invoice.HasIndex(i => i.IdempotencyKey).IsUnique();
        invoice.HasIndex(i => new { i.OrganizationId, i.CustomerId });
    }
}
