using Entities.Escuelas;
using Entities.Users;
using System.ComponentModel.DataAnnotations;

namespace Entities.Alumno
{
    public class Alumno
    {
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public string Nombre { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string ApellidoPaterno { get; set; } = string.Empty;

        [StringLength(50)]
        public string? ApellidoMaterno { get; set; }

        [Required]
        [StringLength(100)]
        public string Email { get; set; } = string.Empty;

        [StringLength(50)]
        public string? Matricula { get; set; }

        [StringLength(20)]
        public string? Telefono { get; set; }

        // Relación con Escuela
        public int EscuelaId { get; set; }
        public Escuela? Escuela { get; set; }

        // Relación con Usuario (para login)
        public int? UserId { get; set; }
        public ApplicationUser? User { get; set; }

        // Navegación
        public ICollection<Inscripciones.Inscripcion>? Inscripciones { get; set; }
        public ICollection<Asistencias.Asistencia>? Asistencias { get; set; }
        public ICollection<Entregas.Entrega>? Entregas { get; set; }
    }
}
