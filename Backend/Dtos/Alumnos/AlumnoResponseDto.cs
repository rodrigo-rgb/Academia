namespace Dtos.Alumnos
{
    public class AlumnoResponseDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string ApellidoPaterno { get; set; } = string.Empty;
        public string? ApellidoMaterno { get; set; }
        public string NombreCompleto { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Matricula { get; set; }
        public string? Telefono { get; set; }
        public int EscuelaId { get; set; }
        public string EscuelaNombre { get; set; } = string.Empty;
        public int? UserId { get; set; }
        public string? UserEmail { get; set; }
    }
}
