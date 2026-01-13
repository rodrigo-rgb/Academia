using System.ComponentModel.DataAnnotations;

namespace Dtos.Actividades
{
    public class ActividadCreateDto
    {
        [Required]
        [StringLength(100)]
        public string Titulo { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Descripcion { get; set; }

        public DateTime? FechaLimite { get; set; }

        public int PuntosMaximos { get; set; } = 100;

        [Required]
        public int CursoId { get; set; }
    }
}
