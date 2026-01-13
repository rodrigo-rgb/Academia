using AutoMapper;
using DataAccess.Repository;
using Dtos.Cursos;
using Entities.Cursos;
using Entities.Mentores;
using AppService.Exceptions;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.EntityFrameworkCore;

namespace AppService.Cursos
{
    public class CursoAppService : ICursoAppService
    {
        private readonly IRepository<Curso> _repository;
        private readonly IRepository<Mentor> _mentorRepository;
        private readonly IMapper _mapper;

        public CursoAppService(IRepository<Curso> repository, IRepository<Mentor> mentorRepository, IMapper mapper)
        {
            _repository = repository;
            _mentorRepository = mentorRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<CursoResponseDto>> GetAllCursosAsync()
        {
            var cursos = await _repository.GetAllRepositoryAsync()
                .Include(c => c.Mentor)
                .Include(c => c.Inscripciones)
                .Include(c => c.Actividades)
                .ToListAsync();
            return _mapper.Map<IEnumerable<CursoResponseDto>>(cursos);
        }

        public async Task<IEnumerable<CursoResponseDto>> GetCursosByMentorAsync(int mentorId)
        {
            var cursos = await _repository.GetAllRepositoryAsync()
                .Include(c => c.Mentor)
                .Include(c => c.Inscripciones)
                .Include(c => c.Actividades)
                .Where(c => c.MentorId == mentorId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<CursoResponseDto>>(cursos);
        }

        public async Task<CursoResponseDto> GetCursoAsync(int id)
        {
            var curso = await _repository.GetByIdWithIncludesAsync(
                query => query
                    .Include(c => c.Mentor)
                    .Include(c => c.Inscripciones)
                    .Include(c => c.Actividades),
                id
            );

            if (curso == null)
                throw new NotFoundException($"Curso con Id {id} no encontrado.");

            return _mapper.Map<CursoResponseDto>(curso);
        }

        public async Task<CursoResponseDto> CreateCursoAsync(CursoCreateDto dto)
        {
            var mentor = await _mentorRepository.GetByIdRepositoryAsync(dto.MentorId);
            if (mentor == null)
                throw new BadRequestException("El mentor especificado no existe.");

            var entity = _mapper.Map<Curso>(dto);
            
            // Convertir fechas a UTC para PostgreSQL
            if (entity.FechaInicio.HasValue && entity.FechaInicio.Value.Kind == DateTimeKind.Unspecified)
                entity.FechaInicio = DateTime.SpecifyKind(entity.FechaInicio.Value, DateTimeKind.Utc);
            if (entity.FechaFin.HasValue && entity.FechaFin.Value.Kind == DateTimeKind.Unspecified)
                entity.FechaFin = DateTime.SpecifyKind(entity.FechaFin.Value, DateTimeKind.Utc);
            
            var result = await _repository.AddRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            result.Mentor = mentor;
            return _mapper.Map<CursoResponseDto>(result);
        }

        public async Task<CursoResponseDto?> PatchCursoAsync(int id, JsonPatchDocument<CursoPatchDto> patchDoc)
        {
            var entity = await _repository.GetByIdWithIncludesAsync(
                query => query.Include(c => c.Mentor),
                id
            );

            if (entity == null)
                throw new NotFoundException($"Curso con Id {id} no encontrado.");

            var patchDto = _mapper.Map<CursoPatchDto>(entity);
            patchDoc.ApplyTo(patchDto);
            _mapper.Map(patchDto, entity);

            // Convertir fechas a UTC para PostgreSQL
            if (entity.FechaInicio.HasValue && entity.FechaInicio.Value.Kind == DateTimeKind.Unspecified)
                entity.FechaInicio = DateTime.SpecifyKind(entity.FechaInicio.Value, DateTimeKind.Utc);
            if (entity.FechaFin.HasValue && entity.FechaFin.Value.Kind == DateTimeKind.Unspecified)
                entity.FechaFin = DateTime.SpecifyKind(entity.FechaFin.Value, DateTimeKind.Utc);

            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<CursoResponseDto>(entity);
        }

        public async Task DeleteCursoAsync(int id)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Curso con Id {id} no encontrado.");

            await _repository.DeleteRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
        }
    }
}
