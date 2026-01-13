using System.ComponentModel.DataAnnotations;

namespace Dtos.Entregas
{
    public class EntregaPatchDto
    {
        [StringLength(500)]
        public string? ArchivoUrl { get; set; }

        [StringLength(500)]
        public string? Comentarios { get; set; }

        public int? Calificacion { get; set; }

        public bool? Entregado { get; set; }
    }
}
