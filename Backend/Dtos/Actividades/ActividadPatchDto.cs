using System.ComponentModel.DataAnnotations;

namespace Dtos.Actividades
{
    public class ActividadPatchDto
    {
        [StringLength(100)]
        public string? Titulo { get; set; }

        [StringLength(500)]
        public string? Descripcion { get; set; }

        public DateTime? FechaLimite { get; set; }

        public int? PuntosMaximos { get; set; }
    }
}
