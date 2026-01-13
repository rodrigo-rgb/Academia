using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddUserIdToAlumno : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "UserId",
                table: "Alumnos",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Alumnos_UserId",
                table: "Alumnos",
                column: "UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_Alumnos_AspNetUsers_UserId",
                table: "Alumnos",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Alumnos_AspNetUsers_UserId",
                table: "Alumnos");

            migrationBuilder.DropIndex(
                name: "IX_Alumnos_UserId",
                table: "Alumnos");

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "Alumnos");
        }
    }
}
