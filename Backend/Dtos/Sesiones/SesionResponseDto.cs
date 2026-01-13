namespace Dtos.Sesiones
{
    public class SesionResponseDto
    {
        public int Id { get; set; }
        public int NumeroSesion { get; set; }
        public DateTime Fecha { get; set; }
        public string? Tema { get; set; }
        public string? Descripcion { get; set; }
        public int CursoId { get; set; }
        public string CursoNombre { get; set; } = string.Empty;
        public int TotalAsistencias { get; set; }
    }
}
