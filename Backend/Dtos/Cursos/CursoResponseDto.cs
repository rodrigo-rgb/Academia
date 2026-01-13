namespace Dtos.Cursos
{
    public class CursoResponseDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public DateTime? FechaInicio { get; set; }
        public DateTime? FechaFin { get; set; }
        public int TotalSesiones { get; set; }
        public bool Activo { get; set; }
        public int MentorId { get; set; }
        public string MentorNombre { get; set; } = string.Empty;
        public int CantidadInscritos { get; set; }
        public int CantidadActividades { get; set; }
    }
}
