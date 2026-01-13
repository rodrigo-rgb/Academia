using AutoMapper;
using DataAccess.Repository;
using Dtos.Sesiones;
using Entities.Sesiones;
using Entities.Cursos;
using AppService.Exceptions;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.EntityFrameworkCore;

namespace AppService.Sesiones
{
    public class SesionAppService : ISesionAppService
    {
        private readonly IRepository<Sesion> _repository;
        private readonly IRepository<Curso> _cursoRepository;
        private readonly IMapper _mapper;

        public SesionAppService(IRepository<Sesion> repository, IRepository<Curso> cursoRepository, IMapper mapper)
        {
            _repository = repository;
            _cursoRepository = cursoRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<SesionResponseDto>> GetAllSesionesAsync()
        {
            var sesiones = await _repository.GetAllRepositoryAsync()
                .Include(s => s.Curso)
                .Include(s => s.Asistencias)
                .ToListAsync();
            return _mapper.Map<IEnumerable<SesionResponseDto>>(sesiones);
        }

        public async Task<IEnumerable<SesionResponseDto>> GetSesionesByCursoAsync(int cursoId)
        {
            var sesiones = await _repository.GetAllRepositoryAsync()
                .Include(s => s.Curso)
                .Include(s => s.Asistencias)
                .Where(s => s.CursoId == cursoId)
                .OrderBy(s => s.NumeroSesion)
                .ToListAsync();
            return _mapper.Map<IEnumerable<SesionResponseDto>>(sesiones);
        }

        public async Task<SesionResponseDto> GetSesionAsync(int id)
        {
            var sesion = await _repository.GetByIdWithIncludesAsync(
                query => query
                    .Include(s => s.Curso)
                    .Include(s => s.Asistencias),
                id
            );

            if (sesion == null)
                throw new NotFoundException($"Sesión con Id {id} no encontrada.");

            return _mapper.Map<SesionResponseDto>(sesion);
        }

        public async Task<SesionResponseDto> CreateSesionAsync(SesionCreateDto dto)
        {
            var curso = await _cursoRepository.GetByIdRepositoryAsync(dto.CursoId);
            if (curso == null)
                throw new BadRequestException("El curso especificado no existe.");

            var entity = _mapper.Map<Sesion>(dto);
            
            // Convertir Fecha a UTC para PostgreSQL
            if (entity.Fecha.Kind == DateTimeKind.Unspecified)
                entity.Fecha = DateTime.SpecifyKind(entity.Fecha, DateTimeKind.Utc);
            
            var result = await _repository.AddRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            result.Curso = curso;
            return _mapper.Map<SesionResponseDto>(result);
        }

        public async Task<SesionResponseDto?> PatchSesionAsync(int id, JsonPatchDocument<SesionPatchDto> patchDoc)
        {
            var entity = await _repository.GetByIdWithIncludesAsync(
                query => query.Include(s => s.Curso),
                id
            );

            if (entity == null)
                throw new NotFoundException($"Sesión con Id {id} no encontrada.");

            var patchDto = _mapper.Map<SesionPatchDto>(entity);
            patchDoc.ApplyTo(patchDto);
            _mapper.Map(patchDto, entity);

            // Convertir Fecha a UTC para PostgreSQL
            if (entity.Fecha.Kind == DateTimeKind.Unspecified)
                entity.Fecha = DateTime.SpecifyKind(entity.Fecha, DateTimeKind.Utc);

            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<SesionResponseDto>(entity);
        }

        public async Task DeleteSesionAsync(int id)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Sesión con Id {id} no encontrada.");

            await _repository.DeleteRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
        }
    }
}
