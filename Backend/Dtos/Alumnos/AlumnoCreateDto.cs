using System.ComponentModel.DataAnnotations;

namespace Dtos.Alumnos
{
    public class AlumnoCreateDto
    {
        [Required]
        [StringLength(50)]
        public string Nombre { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string ApellidoPaterno { get; set; } = string.Empty;

        [StringLength(50)]
        public string? ApellidoMaterno { get; set; }

        [Required]
        [StringLength(100)]
        public string Email { get; set; } = string.Empty;

        [StringLength(50)]
        public string? Matricula { get; set; }

        [StringLength(20)]
        public string? Telefono { get; set; }

        [Required]
        public int EscuelaId { get; set; }

        public int? UserId { get; set; }
    }
}
