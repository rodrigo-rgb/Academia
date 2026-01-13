using System.ComponentModel.DataAnnotations;

namespace Dtos.Mentores
{
    public class MentorPatchDto
    {
        [StringLength(50)]
        public string? Nombre { get; set; }

        [StringLength(50)]
        public string? ApellidoPaterno { get; set; }

        [StringLength(50)]
        public string? ApellidoMaterno { get; set; }

        [StringLength(100)]
        public string? Email { get; set; }

        [StringLength(100)]
        public string? Especialidad { get; set; }

        [StringLength(20)]
        public string? Telefono { get; set; }

        public int? UserId { get; set; }
    }
}
