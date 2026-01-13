using Microsoft.AspNetCore.Identity;

namespace Entities.Users
{
    public class ApplicationUser : IdentityUser<int>
    {
        public string? UserType { get; set; } // Admin, Mentor, Alumno
        public bool MustChangePassword { get; set; } = false;
    }
}
