using System.ComponentModel.DataAnnotations;

namespace Dtos.Asistencias
{
    public class AsistenciaPatchDto
    {
        public bool? Presente { get; set; }

        [StringLength(200)]
        public string? Observaciones { get; set; }
    }
}
