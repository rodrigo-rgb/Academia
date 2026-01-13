using AppService.AuthServices;
using DataAccess;
using Dtos.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AccountController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly ApplicationDBContext _context;

        public AccountController(IAuthService authService, ApplicationDBContext context)
        {
            _authService = authService;
            _context = context;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterModel model)
        {
            var message = await _authService.RegisterAsync(model);
            return Ok(new { message });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginModel model)
        {
            var response = await _authService.LoginAsync(model);
            return Ok(response);
        }

        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            await _authService.ChangePasswordAsync(userId, dto);
            return Ok(new { message = "Contraseña actualizada exitosamente" });
        }

        [HttpPost("addrole")]
        public async Task<IActionResult> AddRoleToUser([FromBody] AddRoleModel model)
        {
            var message = await _authService.AddRoleToUserAsync(model);
            return Ok(new { message });
        }

        [Authorize]
        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            if (role == "Alumno")
            {
                var alumno = await _context.Alumnos
                    .Include(a => a.Escuela)
                    .FirstOrDefaultAsync(a => a.UserId == userId);
                
                if (alumno != null)
                {
                    return Ok(new { 
                        type = "Alumno", 
                        id = alumno.Id,
                        nombre = $"{alumno.Nombre} {alumno.ApellidoPaterno}",
                        email = alumno.Email,
                        escuela = alumno.Escuela?.Nombre
                    });
                }
            }
            else if (role == "Mentor")
            {
                var mentor = await _context.Mentores
                    .FirstOrDefaultAsync(m => m.UserId == userId);
                
                if (mentor != null)
                {
                    return Ok(new { 
                        type = "Mentor", 
                        id = mentor.Id,
                        nombre = $"{mentor.Nombre} {mentor.ApellidoPaterno}",
                        email = mentor.Email,
                        especialidad = mentor.Especialidad
                    });
                }
            }
            else if (role == "Admin")
            {
                return Ok(new { 
                    type = "Admin", 
                    id = userId,
                    nombre = "Administrador"
                });
            }

            return Ok(new { type = role, id = (int?)null, nombre = "Sin perfil asignado" });
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            // Obtener IDs de usuarios ya vinculados
            var alumnoUserIds = await _context.Alumnos
                .Where(a => a.UserId != null)
                .Select(a => a.UserId)
                .ToListAsync();

            var mentorUserIds = await _context.Mentores
                .Where(m => m.UserId != null)
                .Select(m => m.UserId)
                .ToListAsync();

            var linkedUserIds = alumnoUserIds.Concat(mentorUserIds).ToList();

            var users = await _context.Users
                .Select(u => new {
                    u.Id,
                    u.Email,
                    u.UserName,
                    IsLinked = linkedUserIds.Contains(u.Id)
                })
                .OrderBy(u => u.Email)
                .ToListAsync();

            return Ok(users);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("users/alumnos")]
        public async Task<IActionResult> GetUsersForAlumnos()
        {
            // Obtener IDs de usuarios ya vinculados a alumnos
            var linkedUserIds = await _context.Alumnos
                .Where(a => a.UserId != null)
                .Select(a => a.UserId)
                .ToListAsync();

            var users = await _context.Users
                .Where(u => !linkedUserIds.Contains(u.Id))
                .Select(u => new {
                    u.Id,
                    u.Email
                })
                .OrderBy(u => u.Email)
                .ToListAsync();

            return Ok(users);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("users/mentores")]
        public async Task<IActionResult> GetUsersForMentores()
        {
            // Obtener IDs de usuarios ya vinculados a mentores
            var linkedUserIds = await _context.Mentores
                .Where(m => m.UserId != null)
                .Select(m => m.UserId)
                .ToListAsync();

            var users = await _context.Users
                .Where(u => !linkedUserIds.Contains(u.Id))
                .Select(u => new {
                    u.Id,
                    u.Email
                })
                .OrderBy(u => u.Email)
                .ToListAsync();

            return Ok(users);
        }
    }
}
