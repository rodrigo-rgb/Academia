namespace Dtos.Auth
{
    public class LoginResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public bool MustChangePassword { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? UserType { get; set; }
        public List<string> Roles { get; set; } = new();
    }
}
