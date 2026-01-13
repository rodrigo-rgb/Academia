using System.ComponentModel.DataAnnotations;

namespace Dtos.Alumnos
{
    public class AlumnoPatchDto
    {
        [StringLength(50)]
        public string? Nombre { get; set; }

        [StringLength(50)]
        public string? ApellidoPaterno { get; set; }

        [StringLength(50)]
        public string? ApellidoMaterno { get; set; }

        [StringLength(100)]
        public string? Email { get; set; }

        [StringLength(50)]
        public string? Matricula { get; set; }

        [StringLength(20)]
        public string? Telefono { get; set; }

        public int? EscuelaId { get; set; }

        public int? UserId { get; set; }
    }
}
