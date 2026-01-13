using System.ComponentModel.DataAnnotations;

namespace Entities.Escuelas
{
    public class Escuela
    {
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Nombre { get; set; } = string.Empty;

        [StringLength(200)]
        public string? Direccion { get; set; }

        [StringLength(20)]
        public string? Telefono { get; set; }

        [StringLength(100)]
        public string? Email { get; set; }

        // Navegación
        public ICollection<Alumno.Alumno>? Alumnos { get; set; }
    }
}
