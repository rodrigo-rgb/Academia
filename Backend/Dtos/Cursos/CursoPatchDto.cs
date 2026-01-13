using System.ComponentModel.DataAnnotations;

namespace Dtos.Cursos
{
    public class CursoPatchDto
    {
        [StringLength(100)]
        public string? Nombre { get; set; }

        [StringLength(500)]
        public string? Descripcion { get; set; }

        public DateTime? FechaInicio { get; set; }

        public DateTime? FechaFin { get; set; }

        public int? TotalSesiones { get; set; }

        public bool? Activo { get; set; }

        public int? MentorId { get; set; }
    }
}
