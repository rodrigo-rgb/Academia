using Dtos.Actividades;
using Microsoft.AspNetCore.JsonPatch;

namespace AppService.Actividades
{
    public interface IActividadAppService
    {
        Task<IEnumerable<ActividadResponseDto>> GetAllActividadesAsync();
        Task<IEnumerable<ActividadResponseDto>> GetActividadesByCursoAsync(int cursoId);
        Task<ActividadResponseDto> GetActividadAsync(int id);
        Task<ActividadResponseDto> CreateActividadAsync(ActividadCreateDto dto);
        Task<ActividadResponseDto?> PatchActividadAsync(int id, JsonPatchDocument<ActividadPatchDto> patchDoc);
        Task DeleteActividadAsync(int id);
    }
}
