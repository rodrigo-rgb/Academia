using Dtos.Cursos;
using Microsoft.AspNetCore.JsonPatch;

namespace AppService.Cursos
{
    public interface ICursoAppService
    {
        Task<IEnumerable<CursoResponseDto>> GetAllCursosAsync();
        Task<IEnumerable<CursoResponseDto>> GetCursosByMentorAsync(int mentorId);
        Task<CursoResponseDto> GetCursoAsync(int id);
        Task<CursoResponseDto> CreateCursoAsync(CursoCreateDto dto);
        Task<CursoResponseDto?> PatchCursoAsync(int id, JsonPatchDocument<CursoPatchDto> patchDoc);
        Task DeleteCursoAsync(int id);
    }
}
