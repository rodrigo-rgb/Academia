using Entities.Cursos;
using System.ComponentModel.DataAnnotations;

namespace Entities.Sesiones
{
    public class Sesion
    {
        public int Id { get; set; }

        [Required]
        public int NumeroSesion { get; set; }

        [Required]
        public DateTime Fecha { get; set; }

        [StringLength(200)]
        public string? Tema { get; set; }

        [StringLength(500)]
        public string? Descripcion { get; set; }

        // Relación con Curso
        public int CursoId { get; set; }
        public Curso? Curso { get; set; }

        // Navegación
        public ICollection<Asistencias.Asistencia>? Asistencias { get; set; }
    }
}
