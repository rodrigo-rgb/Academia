using Dtos.Auth;

namespace AppService.AuthServices
{
    public interface IAuthService
    {
        Task<string> RegisterAsync(RegisterModel model);
        Task<LoginResponseDto> LoginAsync(LoginModel model);
        Task<string> AddRoleToUserAsync(AddRoleModel model);
        Task<bool> AccountExists(string email);
        Task ChangePasswordAsync(int userId, ChangePasswordDto dto);
    }
}
