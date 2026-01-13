using AutoMapper;
using DataAccess.Repository;
using Dtos.Actividades;
using Entities.Actividades;
using Entities.Cursos;
using AppService.Exceptions;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.EntityFrameworkCore;

namespace AppService.Actividades
{
    public class ActividadAppService : IActividadAppService
    {
        private readonly IRepository<Actividad> _repository;
        private readonly IRepository<Curso> _cursoRepository;
        private readonly IMapper _mapper;

        public ActividadAppService(IRepository<Actividad> repository, IRepository<Curso> cursoRepository, IMapper mapper)
        {
            _repository = repository;
            _cursoRepository = cursoRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<ActividadResponseDto>> GetAllActividadesAsync()
        {
            var actividades = await _repository.GetAllRepositoryAsync()
                .Include(a => a.Curso)
                .Include(a => a.Entregas)
                .ToListAsync();
            return _mapper.Map<IEnumerable<ActividadResponseDto>>(actividades);
        }

        public async Task<IEnumerable<ActividadResponseDto>> GetActividadesByCursoAsync(int cursoId)
        {
            var actividades = await _repository.GetAllRepositoryAsync()
                .Include(a => a.Curso)
                .Include(a => a.Entregas)
                .Where(a => a.CursoId == cursoId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<ActividadResponseDto>>(actividades);
        }

        public async Task<ActividadResponseDto> GetActividadAsync(int id)
        {
            var actividad = await _repository.GetByIdWithIncludesAsync(
                query => query
                    .Include(a => a.Curso)
                    .Include(a => a.Entregas),
                id
            );

            if (actividad == null)
                throw new NotFoundException($"Actividad con Id {id} no encontrada.");

            return _mapper.Map<ActividadResponseDto>(actividad);
        }

        public async Task<ActividadResponseDto> CreateActividadAsync(ActividadCreateDto dto)
        {
            var curso = await _cursoRepository.GetByIdRepositoryAsync(dto.CursoId);
            if (curso == null)
                throw new BadRequestException("El curso especificado no existe.");

            var entity = _mapper.Map<Actividad>(dto);
            
            // Convertir FechaLimite a UTC para PostgreSQL
            if (entity.FechaLimite.HasValue && entity.FechaLimite.Value.Kind == DateTimeKind.Unspecified)
                entity.FechaLimite = DateTime.SpecifyKind(entity.FechaLimite.Value, DateTimeKind.Utc);
            
            var result = await _repository.AddRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            result.Curso = curso;
            return _mapper.Map<ActividadResponseDto>(result);
        }

        public async Task<ActividadResponseDto?> PatchActividadAsync(int id, JsonPatchDocument<ActividadPatchDto> patchDoc)
        {
            var entity = await _repository.GetByIdWithIncludesAsync(
                query => query.Include(a => a.Curso),
                id
            );

            if (entity == null)
                throw new NotFoundException($"Actividad con Id {id} no encontrada.");

            var patchDto = _mapper.Map<ActividadPatchDto>(entity);
            patchDoc.ApplyTo(patchDto);
            _mapper.Map(patchDto, entity);

            // Convertir FechaLimite a UTC para PostgreSQL
            if (entity.FechaLimite.HasValue && entity.FechaLimite.Value.Kind == DateTimeKind.Unspecified)
                entity.FechaLimite = DateTime.SpecifyKind(entity.FechaLimite.Value, DateTimeKind.Utc);

            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<ActividadResponseDto>(entity);
        }

        public async Task DeleteActividadAsync(int id)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Actividad con Id {id} no encontrada.");

            await _repository.DeleteRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
        }
    }
}
