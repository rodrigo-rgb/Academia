using Dtos.Entregas;
using Microsoft.AspNetCore.JsonPatch;

namespace AppService.Entregas
{
    public interface IEntregaAppService
    {
        Task<IEnumerable<EntregaResponseDto>> GetAllEntregasAsync();
        Task<IEnumerable<EntregaResponseDto>> GetEntregasByActividadAsync(int actividadId);
        Task<IEnumerable<EntregaResponseDto>> GetEntregasByAlumnoAsync(int alumnoId);
        Task<IEnumerable<EntregaResponseDto>> GetEntregasByCursoAsync(int cursoId);
        Task<EntregaResponseDto> GetEntregaAsync(int id);
        Task<EntregaResponseDto> CreateEntregaAsync(EntregaCreateDto dto);
        Task<EntregaResponseDto?> PatchEntregaAsync(int id, JsonPatchDocument<EntregaPatchDto> patchDoc);
        Task DeleteEntregaAsync(int id);
    }
}
