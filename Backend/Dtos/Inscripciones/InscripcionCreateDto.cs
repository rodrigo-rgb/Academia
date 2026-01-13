using System.ComponentModel.DataAnnotations;

namespace Dtos.Inscripciones
{
    public class InscripcionCreateDto
    {
        [Required]
        public int AlumnoId { get; set; }

        [Required]
        public int CursoId { get; set; }
    }
}
