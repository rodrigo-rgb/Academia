using System.ComponentModel.DataAnnotations;

namespace Dtos.Sesiones
{
    public class SesionPatchDto
    {
        public int? NumeroSesion { get; set; }

        public DateTime? Fecha { get; set; }

        [StringLength(200)]
        public string? Tema { get; set; }

        [StringLength(500)]
        public string? Descripcion { get; set; }
    }
}
