namespace Dtos.Asistencias
{
    public class AsistenciaBulkCreateDto
    {
        public int SesionId { get; set; }
        public List<AsistenciaAlumnoDto> Asistencias { get; set; } = new();
    }

    public class AsistenciaAlumnoDto
    {
        public int AlumnoId { get; set; }
        public bool Presente { get; set; }
        public string? Observaciones { get; set; }
    }
}
