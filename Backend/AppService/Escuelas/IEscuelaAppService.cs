using Dtos.Escuelas;
using Microsoft.AspNetCore.JsonPatch;

namespace AppService.Escuelas
{
    public interface IEscuelaAppService
    {
        Task<IEnumerable<EscuelaResponseDto>> GetAllEscuelasAsync();
        Task<EscuelaResponseDto> GetEscuelaAsync(int id);
        Task<EscuelaResponseDto> CreateEscuelaAsync(EscuelaCreateDto dto);
        Task<EscuelaResponseDto?> PatchEscuelaAsync(int id, JsonPatchDocument<EscuelaPatchDto> patchDoc);
        Task DeleteEscuelaAsync(int id);
    }
}
