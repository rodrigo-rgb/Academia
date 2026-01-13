using System.ComponentModel.DataAnnotations;

namespace Dtos.Mentores
{
    public class MentorCreateDto
    {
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

        public int? UserId { get; set; }
    }
}
