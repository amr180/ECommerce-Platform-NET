using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ECommerce_Platform_NET.DataAccess.Migrations;

/// <inheritdoc />
public partial class _20261218122003_addDisplayOrder : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "DisplayOrder",
            table: "Categories",
            type: "nvarchar(max)",
            nullable: false,
            defaultValue: "");

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 1,
            column: "DisplayOrder",
            value: "");

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 2,
            column: "DisplayOrder",
            value: "");

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 3,
            column: "DisplayOrder",
            value: "");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "DisplayOrder",
            table: "Categories");
    }
}
