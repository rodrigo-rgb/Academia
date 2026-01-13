using System.ComponentModel.DataAnnotations;

namespace Dtos.Auth
{
    public class AddRoleModel
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Role { get; set; } = string.Empty;
    }
}
