using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ECommerce_Platform_NET.DataAccess.Migrations;

/// <inheritdoc />
public partial class _20261203204405_updatecategoryId : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.RenameColumn(
            name: "Id",
            table: "Categories",
            newName: "Id_Category");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.RenameColumn(
            name: "Id_Category",
            table: "Categories",
            newName: "Id");
    }
}
