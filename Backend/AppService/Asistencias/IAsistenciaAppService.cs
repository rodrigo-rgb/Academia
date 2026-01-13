using Dtos.Asistencias;
using Microsoft.AspNetCore.JsonPatch;

namespace AppService.Asistencias
{
    public interface IAsistenciaAppService
    {
        Task<IEnumerable<AsistenciaResponseDto>> GetAllAsistenciasAsync();
        Task<IEnumerable<AsistenciaResponseDto>> GetAsistenciasBySesionAsync(int sesionId);
        Task<IEnumerable<AsistenciaResponseDto>> GetAsistenciasByAlumnoAsync(int alumnoId);
        Task<IEnumerable<AsistenciaResponseDto>> GetAsistenciasByCursoAsync(int cursoId);
        Task<AsistenciaResponseDto> GetAsistenciaAsync(int id);
        Task<AsistenciaResponseDto> CreateAsistenciaAsync(AsistenciaCreateDto dto);
        Task<IEnumerable<AsistenciaResponseDto>> CreateAsistenciasBulkAsync(AsistenciaBulkCreateDto dto);
        Task<AsistenciaResponseDto?> PatchAsistenciaAsync(int id, JsonPatchDocument<AsistenciaPatchDto> patchDoc);
        Task DeleteAsistenciaAsync(int id);
    }
}
