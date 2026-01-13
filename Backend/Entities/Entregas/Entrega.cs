using System.ComponentModel.DataAnnotations;

namespace Entities.Entregas
{
    public class Entrega
    {
        public int Id { get; set; }

        public DateTime FechaEntrega { get; set; } = DateTime.UtcNow;

        [StringLength(500)]
        public string? ArchivoUrl { get; set; }

        [StringLength(500)]
        public string? Comentarios { get; set; }

        public int? Calificacion { get; set; }

        public bool Entregado { get; set; } = true;

        // Relación con Actividad
        public int ActividadId { get; set; }
        public Actividades.Actividad? Actividad { get; set; }

        // Relación con Alumno
        public int AlumnoId { get; set; }
        public Alumno.Alumno? Alumno { get; set; }
    }
}
