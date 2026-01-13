using System.ComponentModel.DataAnnotations;

namespace Dtos.Asistencias
{
    public class AsistenciaCreateDto
    {
        [Required]
        public int SesionId { get; set; }

        [Required]
        public int AlumnoId { get; set; }

        public bool Presente { get; set; } = false;

        [StringLength(200)]
        public string? Observaciones { get; set; }
    }
}
