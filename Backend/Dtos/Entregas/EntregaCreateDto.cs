using System.ComponentModel.DataAnnotations;

namespace Dtos.Entregas
{
    public class EntregaCreateDto
    {
        [Required]
        public int ActividadId { get; set; }

        [Required]
        public int AlumnoId { get; set; }

        [StringLength(500)]
        public string? ArchivoUrl { get; set; }

        [StringLength(500)]
        public string? Comentarios { get; set; }
    }
}
