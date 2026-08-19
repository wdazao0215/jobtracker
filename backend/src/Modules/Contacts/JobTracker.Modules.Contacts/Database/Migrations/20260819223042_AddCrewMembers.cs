using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JobTracker.Modules.Contacts.Database.Migrations
{
    /// <inheritdoc />
    public partial class AddCrewMembers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "crew_members",
                schema: "contacts",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    organization_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    role = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    email = table.Column<string>(type: "character varying(320)", maxLength: 320, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_crew_members", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ix_crew_members_organization_id_name",
                schema: "contacts",
                table: "crew_members",
                columns: new[] { "organization_id", "name" });

            migrationBuilder.Sql(@"
                INSERT INTO contacts.crew_members (id, organization_id, name, role, email) VALUES
                    ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-000000000001', 'Marcus Webb',    'Crew lead',   'm.webb@jobtracker.example'),
                    ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-000000000001', 'Dana Ortiz',     'Roofer',      'd.ortiz@jobtracker.example'),
                    ('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-000000000001', 'Priya Raman',    'Inspector',   'p.raman@jobtracker.example'),
                    ('00000000-0000-0000-0000-0000000000c4', '00000000-0000-0000-0000-000000000001', 'Tomas Lindqvist','Apprentice',  't.lindqvist@jobtracker.example')
                ON CONFLICT (id) DO NOTHING;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "crew_members",
                schema: "contacts");
        }
    }
}
