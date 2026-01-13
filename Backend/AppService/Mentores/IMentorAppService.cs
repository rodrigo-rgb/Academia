using Dtos.Mentores;
using Microsoft.AspNetCore.JsonPatch;

namespace AppService.Mentores
{
    public interface IMentorAppService
    {
        Task<IEnumerable<MentorResponseDto>> GetAllMentoresAsync();
        Task<MentorResponseDto> GetMentorAsync(int id);
        Task<MentorResponseDto> CreateMentorAsync(MentorCreateDto dto);
        Task<MentorResponseDto?> PatchMentorAsync(int id, JsonPatchDocument<MentorPatchDto> patchDoc);
        Task<MentorResponseDto> UpdateMentorAsync(int id, MentorPatchDto dto);
        Task DeleteMentorAsync(int id);
    }
}
