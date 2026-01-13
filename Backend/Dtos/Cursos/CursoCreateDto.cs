using System.ComponentModel.DataAnnotations;

namespace Dtos.Cursos
{
    public class CursoCreateDto
    {
        [Required]
        [StringLength(100)]
        public string Nombre { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Descripcion { get; set; }

        public DateTime? FechaInicio { get; set; }

        public DateTime? FechaFin { get; set; }

        public int TotalSesiones { get; set; }

        [Required]
        public int MentorId { get; set; }
    }
}
