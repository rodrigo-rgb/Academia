namespace Dtos.Inscripciones
{
    public class InscripcionResponseDto
    {
        public int Id { get; set; }
        public DateTime FechaInscripcion { get; set; }
        public bool Activo { get; set; }
        public int AlumnoId { get; set; }
        public string AlumnoNombre { get; set; } = string.Empty;
        public string AlumnoEmail { get; set; } = string.Empty;
        public string EscuelaNombre { get; set; } = string.Empty;
        public int CursoId { get; set; }
        public string CursoNombre { get; set; } = string.Empty;
    }
}
