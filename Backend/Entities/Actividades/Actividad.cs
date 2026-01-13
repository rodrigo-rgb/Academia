using Entities.Cursos;
using System.ComponentModel.DataAnnotations;

namespace Entities.Actividades
{
    public class Actividad
    {
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Titulo { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Descripcion { get; set; }

        public DateTime? FechaLimite { get; set; }

        public int PuntosMaximos { get; set; } = 100;

        // Relación con Curso
        public int CursoId { get; set; }
        public Curso? Curso { get; set; }

        // Navegación
        public ICollection<Entregas.Entrega>? Entregas { get; set; }
    }
}
