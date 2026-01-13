namespace Dtos.Entregas
{
    public class EntregaResponseDto
    {
        public int Id { get; set; }
        public DateTime FechaEntrega { get; set; }
        public string? ArchivoUrl { get; set; }
        public string? Comentarios { get; set; }
        public int? Calificacion { get; set; }
        public bool Entregado { get; set; }
        public int ActividadId { get; set; }
        public string ActividadTitulo { get; set; } = string.Empty;
        public int AlumnoId { get; set; }
        public string AlumnoNombre { get; set; } = string.Empty;
    }
}
