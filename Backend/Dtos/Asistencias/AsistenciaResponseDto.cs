namespace Dtos.Asistencias
{
    public class AsistenciaResponseDto
    {
        public int Id { get; set; }
        public bool Presente { get; set; }
        public DateTime FechaRegistro { get; set; }
        public string? Observaciones { get; set; }
        public int SesionId { get; set; }
        public int NumeroSesion { get; set; }
        public string? TemaSesion { get; set; }
        public int AlumnoId { get; set; }
        public string AlumnoNombre { get; set; } = string.Empty;
    }
}
