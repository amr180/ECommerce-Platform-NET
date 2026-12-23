using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ECommerce_Platform_NET.DataAccess.Migrations;

/// <inheritdoc />
public partial class _20261218231303_updateOrderDisplay : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterColumn<int>(
            name: "DisplayOrder",
            table: "Categories",
            type: "int",
            nullable: false,
            oldClrType: typeof(string),
            oldType: "nvarchar(max)");

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 1,
            column: "DisplayOrder",
            value: 0);

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 2,
            column: "DisplayOrder",
            value: 0);

        migrationBuilder.UpdateData(
            table: "Categories",
            keyColumn: "Id_Category",
            keyValue: 3,
            column: "DisplayOrder",
            value: 0);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterColumn<string>(
            name: "DisplayOrder",
            table: "Categories",
            type: "nvarchar(max)",
            nullable: false,
            oldClrType: typeof(int),
            oldType: "int");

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
}
