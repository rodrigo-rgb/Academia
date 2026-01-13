using System.ComponentModel.DataAnnotations;

namespace Entities.Inscripciones
{
    public class Inscripcion
    {
        public int Id { get; set; }

        public DateTime FechaInscripcion { get; set; } = DateTime.UtcNow;

        public bool Activo { get; set; } = true;

        // Relación con Alumno
        public int AlumnoId { get; set; }
        public Alumno.Alumno? Alumno { get; set; }

        // Relación con Curso
        public int CursoId { get; set; }
        public Cursos.Curso? Curso { get; set; }
    }
}
