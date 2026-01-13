using System.ComponentModel.DataAnnotations;

namespace Entities.Asistencias
{
    public class Asistencia
    {
        public int Id { get; set; }

        public bool Presente { get; set; } = false;

        public DateTime FechaRegistro { get; set; } = DateTime.UtcNow;

        [StringLength(200)]
        public string? Observaciones { get; set; }

        // Relación con Sesión
        public int SesionId { get; set; }
        public Sesiones.Sesion? Sesion { get; set; }

        // Relación con Alumno
        public int AlumnoId { get; set; }
        public Alumno.Alumno? Alumno { get; set; }
    }
}
