using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ECommerce_Platform_NET.DataAccess.Migrations;

/// <inheritdoc />
public partial class _20261219220930_updatedata : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 1,
            column: "DisplayOrder",
            value: 5);

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 2,
            column: "DisplayOrder",
            value: 2);

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 3,
            column: "DisplayOrder",
            value: 1);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 1,
            column: "DisplayOrder",
            value: 45);

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 2,
            column: "DisplayOrder",
            value: 3);

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 3,
            column: "DisplayOrder",
            value: 1);
    }
}
