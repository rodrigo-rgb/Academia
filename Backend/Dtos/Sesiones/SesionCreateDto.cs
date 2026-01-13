using System.ComponentModel.DataAnnotations;

namespace Dtos.Sesiones
{
    public class SesionCreateDto
    {
        [Required]
        public int NumeroSesion { get; set; }

        [Required]
        public DateTime Fecha { get; set; }

        [StringLength(200)]
        public string? Tema { get; set; }

        [StringLength(500)]
        public string? Descripcion { get; set; }

        [Required]
        public int CursoId { get; set; }
    }
}
