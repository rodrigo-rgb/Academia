using Entities.Mentores;
using System.ComponentModel.DataAnnotations;

namespace Entities.Cursos
{
    public class Curso
    {
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Nombre { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Descripcion { get; set; }

        public DateTime? FechaInicio { get; set; }

        public DateTime? FechaFin { get; set; }

        public int TotalSesiones { get; set; }

        public bool Activo { get; set; } = true;

        // Relación con Mentor
        public int MentorId { get; set; }
        public Mentor? Mentor { get; set; }

        // Navegación
        public ICollection<Sesiones.Sesion>? Sesiones { get; set; }
        public ICollection<Actividades.Actividad>? Actividades { get; set; }
        public ICollection<Inscripciones.Inscripcion>? Inscripciones { get; set; }
    }
}
