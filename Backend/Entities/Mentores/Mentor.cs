using Entities.Users;
using System.ComponentModel.DataAnnotations;

namespace Entities.Mentores
{
    public class Mentor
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

        [StringLength(100)]
        public string? Especialidad { get; set; }

        [StringLength(20)]
        public string? Telefono { get; set; }

        // Relación con Usuario (opcional, para login)
        public int? UserId { get; set; }
        public ApplicationUser? User { get; set; }

        // Navegación
        public ICollection<Cursos.Curso>? Cursos { get; set; }
    }
}
