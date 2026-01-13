using Dtos.Inscripciones;

namespace AppService.Inscripciones
{
    public interface IInscripcionAppService
    {
        Task<IEnumerable<InscripcionResponseDto>> GetAllInscripcionesAsync();
        Task<IEnumerable<InscripcionResponseDto>> GetInscripcionesByCursoAsync(int cursoId);
        Task<IEnumerable<InscripcionResponseDto>> GetInscripcionesByAlumnoAsync(int alumnoId);
        Task<InscripcionResponseDto> GetInscripcionAsync(int id);
        Task<InscripcionResponseDto> CreateInscripcionAsync(InscripcionCreateDto dto);
        Task DeleteInscripcionAsync(int id);
    }
}
