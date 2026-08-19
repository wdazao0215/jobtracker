using Microsoft.EntityFrameworkCore.Migrations;
using NpgsqlTypes;

#nullable disable

namespace JobTracker.Modules.Jobs.Infrastructure.Database.Migrations
{
    /// <inheritdoc />
    public partial class AddFullTextAndCursorIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_outbox_messages_processed_on_utc",
                schema: "jobs",
                table: "outbox_messages");

            migrationBuilder.AddColumn<NpgsqlTsVector>(
                name: "search_vector",
                schema: "jobs",
                table: "jobs",
                type: "tsvector",
                nullable: true,
                computedColumnSql: "setweight(to_tsvector('english', coalesce(title, '')), 'A') || setweight(to_tsvector('english', coalesce(description, '')), 'B')",
                stored: true);

            migrationBuilder.CreateIndex(
                name: "ix_outbox_messages_occurred_on_utc",
                schema: "jobs",
                table: "outbox_messages",
                column: "occurred_on_utc",
                filter: "processed_on_utc IS NULL");

            migrationBuilder.CreateIndex(
                name: "ix_jobs_organization_id_created_at_id",
                schema: "jobs",
                table: "jobs",
                columns: new[] { "organization_id", "created_at", "id" },
                descending: new[] { false, true, true });

            migrationBuilder.CreateIndex(
                name: "ix_jobs_search_vector",
                schema: "jobs",
                table: "jobs",
                column: "search_vector")
                .Annotation("Npgsql:IndexMethod", "GIN");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_outbox_messages_occurred_on_utc",
                schema: "jobs",
                table: "outbox_messages");

            migrationBuilder.DropIndex(
                name: "ix_jobs_organization_id_created_at_id",
                schema: "jobs",
                table: "jobs");

            migrationBuilder.DropIndex(
                name: "ix_jobs_search_vector",
                schema: "jobs",
                table: "jobs");

            migrationBuilder.DropColumn(
                name: "search_vector",
                schema: "jobs",
                table: "jobs");

            migrationBuilder.CreateIndex(
                name: "ix_outbox_messages_processed_on_utc",
                schema: "jobs",
                table: "outbox_messages",
                column: "processed_on_utc");
        }
    }
}
