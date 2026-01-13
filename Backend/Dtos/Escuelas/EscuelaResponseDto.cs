namespace Dtos.Escuelas
{
    public class EscuelaResponseDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Direccion { get; set; }
        public string? Telefono { get; set; }
        public string? Email { get; set; }
        public int CantidadAlumnos { get; set; }
    }
}
