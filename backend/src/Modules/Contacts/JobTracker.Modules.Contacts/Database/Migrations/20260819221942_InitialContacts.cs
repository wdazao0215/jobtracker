using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace JobTracker.Modules.Contacts.Database.Migrations
{
    /// <inheritdoc />
    public partial class InitialContacts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "contacts");

            migrationBuilder.CreateTable(
                name: "customers",
                schema: "contacts",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    organization_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    email = table.Column<string>(type: "character varying(320)", maxLength: 320, nullable: false),
                    phone = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    city = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_customers", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ix_customers_organization_id_name",
                schema: "contacts",
                table: "customers",
                columns: new[] { "organization_id", "name" });

            migrationBuilder.Sql(@"
                INSERT INTO contacts.customers (id, organization_id, name, email, phone, city) VALUES
                    ('00000000-0000-0000-0000-0000000000aa', '00000000-0000-0000-0000-000000000001', 'Acme Property Group',  'billing@acmeproperty.example',  '+1-512-555-0101', 'Austin'),
                    ('00000000-0000-0000-0000-0000000000bb', '00000000-0000-0000-0000-000000000001', 'Bluebonnet Realty',    'accounts@bluebonnet.example',   '+1-512-555-0142', 'Austin'),
                    ('00000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-000000000001', 'Cedar Park Schools',   'facilities@cedarpark.example',  '+1-512-555-0188', 'Cedar Park'),
                    ('00000000-0000-0000-0000-0000000000dd', '00000000-0000-0000-0000-000000000001', 'Dominguez Family',     'r.dominguez@example.com',       '+1-512-555-0119', 'Round Rock'),
                    ('00000000-0000-0000-0000-0000000000ee', '00000000-0000-0000-0000-000000000001', 'Eastside Warehousing', 'ops@eastside-wh.example',       '+1-512-555-0173', 'Austin')
                ON CONFLICT (id) DO NOTHING;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "customers",
                schema: "contacts");
        }
    }
}
