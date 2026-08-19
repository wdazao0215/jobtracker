using JobTracker.Modules.Jobs.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using NpgsqlTypes;

namespace JobTracker.Modules.Jobs.Infrastructure.Database.Configurations;

internal sealed class JobConfiguration : IEntityTypeConfiguration<Job>
{
    public const string SearchVectorProperty = "SearchVector";

    public void Configure(EntityTypeBuilder<Job> builder)
    {
        builder.ToTable("jobs");

        builder.HasKey(job => job.Id);
        builder.Property(job => job.Id).ValueGeneratedNever();

        builder.Property(job => job.Title)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(job => job.Description)
            .HasMaxLength(2000)
            .IsRequired();

        builder.Property(job => job.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        builder.Property(job => job.OrganizationId).IsRequired();
        builder.Property(job => job.CancellationReason).HasMaxLength(500);
        builder.Property(job => job.CustomerId).IsRequired();

        builder.OwnsOne(job => job.Address, address =>
        {
            address.Property(a => a.Street).HasColumnName("street").HasMaxLength(200).IsRequired();
            address.Property(a => a.City).HasColumnName("city").HasMaxLength(100).IsRequired();
            address.Property(a => a.State).HasColumnName("state").HasMaxLength(50).IsRequired();
            address.Property(a => a.ZipCode).HasColumnName("zip_code").HasMaxLength(20).IsRequired();
            address.Property(a => a.Latitude).HasColumnName("latitude").IsRequired();
            address.Property(a => a.Longitude).HasColumnName("longitude").IsRequired();
        });

        builder.Navigation(job => job.Address).IsRequired();

        builder.HasMany(job => job.Photos)
            .WithOne()
            .HasForeignKey("JobId")
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);

        builder.Metadata
            .FindNavigation(nameof(Job.Photos))!
            .SetPropertyAccessMode(PropertyAccessMode.Field);

        builder
            .Property<NpgsqlTsVector>(SearchVectorProperty)
            .HasColumnName("search_vector")
            .HasComputedColumnSql(
                "setweight(to_tsvector('english', coalesce(title, '')), 'A') || " +
                "setweight(to_tsvector('english', coalesce(description, '')), 'B')",
                stored: true);

        builder.HasIndex(SearchVectorProperty).HasMethod("GIN");

        builder.HasIndex(job => new { job.OrganizationId, job.Status });
        builder.HasIndex(job => new { job.OrganizationId, job.ScheduledDate });

        builder
            .HasIndex(job => new { job.OrganizationId, job.CreatedAt, job.Id })
            .IsDescending(false, true, true);
    }
}
