using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace ECommerce_Platform_NET.DataAccess.Migrations;

/// <inheritdoc />
public partial class _20261205170722_AddDescriptioAndNote : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Description",
            table: "Categories",
            type: "nvarchar(max)",
            nullable: false,
            defaultValue: "");

        migrationBuilder.AddColumn<string>(
            name: "Note",
            table: "Categories",
            type: "nvarchar(max)",
            nullable: false,
            defaultValue: "");

        migrationBuilder.InsertData(
            table: "Categories",
            columns: new[] { "Id_Category", "Description", "Name", "Note" },
            values: new object[,]
            {
                { 1, "", "Electronics", "" },
                { 2, "", "Clothing", "" },
                { 3, "", "Books", "" }
            });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DeleteData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 1);

        migrationBuilder.DeleteData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 2);

        migrationBuilder.DeleteData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 3);

        migrationBuilder.DropColumn(
            name: "Description",
            table: "Categories");

        migrationBuilder.DropColumn(
            name: "Note",
            table: "Categories");
    }
}
