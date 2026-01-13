using Dtos.Sesiones;
using Microsoft.AspNetCore.JsonPatch;

namespace AppService.Sesiones
{
    public interface ISesionAppService
    {
        Task<IEnumerable<SesionResponseDto>> GetAllSesionesAsync();
        Task<IEnumerable<SesionResponseDto>> GetSesionesByCursoAsync(int cursoId);
        Task<SesionResponseDto> GetSesionAsync(int id);
        Task<SesionResponseDto> CreateSesionAsync(SesionCreateDto dto);
        Task<SesionResponseDto?> PatchSesionAsync(int id, JsonPatchDocument<SesionPatchDto> patchDoc);
        Task DeleteSesionAsync(int id);
    }
}
