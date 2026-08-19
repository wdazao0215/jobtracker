using JobTracker.Modules.Contacts.Crew;
using JobTracker.Modules.Contacts.Customers;
using Microsoft.EntityFrameworkCore;

namespace JobTracker.Modules.Contacts.Database;

public sealed class ContactsDbContext : DbContext
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<CrewMember> CrewMembers => Set<CrewMember>();

    public ContactsDbContext(DbContextOptions<ContactsDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("contacts");

        var customer = modelBuilder.Entity<Customer>();

        customer.ToTable("customers");
        customer.HasKey(entity => entity.Id);
        customer.Property(entity => entity.Name).HasMaxLength(200).IsRequired();
        customer.Property(entity => entity.Email).HasMaxLength(320).IsRequired();
        customer.Property(entity => entity.Phone).HasMaxLength(40).IsRequired();
        customer.Property(entity => entity.City).HasMaxLength(100).IsRequired();

        customer.HasIndex(entity => new { entity.OrganizationId, entity.Name });

        var crewMember = modelBuilder.Entity<CrewMember>();

        crewMember.ToTable("crew_members");
        crewMember.HasKey(entity => entity.Id);
        crewMember.Property(entity => entity.Name).HasMaxLength(200).IsRequired();
        crewMember.Property(entity => entity.Role).HasMaxLength(100).IsRequired();
        crewMember.Property(entity => entity.Email).HasMaxLength(320).IsRequired();

        crewMember.HasIndex(entity => new { entity.OrganizationId, entity.Name });
    }
}
