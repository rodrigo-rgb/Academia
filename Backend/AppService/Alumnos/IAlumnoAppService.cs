using Dtos.Alumnos;
using Microsoft.AspNetCore.JsonPatch;

namespace AppService.Alumnos
{
    public interface IAlumnoAppService
    {
        Task<IEnumerable<AlumnoResponseDto>> GetAllAlumnosAsync();
        Task<IEnumerable<AlumnoResponseDto>> GetAlumnosByEscuelaAsync(int escuelaId);
        Task<AlumnoResponseDto> GetAlumnoAsync(int id);
        Task<AlumnoResponseDto> CreateAlumnoAsync(AlumnoCreateDto dto);
        Task<AlumnoResponseDto?> PatchAlumnoAsync(int id, JsonPatchDocument<AlumnoPatchDto> patchDoc);
        Task<AlumnoResponseDto> UpdateAlumnoAsync(int id, AlumnoPatchDto dto);
        Task DeleteAlumnoAsync(int id);
    }
}
