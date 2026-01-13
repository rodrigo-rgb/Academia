namespace Dtos.Actividades
{
    public class ActividadResponseDto
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public DateTime? FechaLimite { get; set; }
        public int PuntosMaximos { get; set; }
        public int CursoId { get; set; }
        public string CursoNombre { get; set; } = string.Empty;
        public int TotalEntregas { get; set; }
    }
}
