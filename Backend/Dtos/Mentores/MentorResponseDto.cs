namespace Dtos.Mentores
{
    public class MentorResponseDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string ApellidoPaterno { get; set; } = string.Empty;
        public string? ApellidoMaterno { get; set; }
        public string NombreCompleto { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Especialidad { get; set; }
        public string? Telefono { get; set; }
        public int CantidadCursos { get; set; }
        public int? UserId { get; set; }
        public string? UserEmail { get; set; }
    }
}
