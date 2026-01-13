using AutoMapper;
using DataAccess.Repository;
using Dtos.Entregas;
using Entities.Entregas;
using Entities.Alumno;
using Entities.Actividades;
using AppService.Exceptions;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.EntityFrameworkCore;

namespace AppService.Entregas
{
    public class EntregaAppService : IEntregaAppService
    {
        private readonly IRepository<Entrega> _repository;
        private readonly IRepository<Alumno> _alumnoRepository;
        private readonly IRepository<Actividad> _actividadRepository;
        private readonly IMapper _mapper;

        public EntregaAppService(
            IRepository<Entrega> repository,
            IRepository<Alumno> alumnoRepository,
            IRepository<Actividad> actividadRepository,
            IMapper mapper)
        {
            _repository = repository;
            _alumnoRepository = alumnoRepository;
            _actividadRepository = actividadRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<EntregaResponseDto>> GetAllEntregasAsync()
        {
            var entregas = await _repository.GetAllRepositoryAsync()
                .Include(e => e.Actividad)
                .Include(e => e.Alumno)
                .ToListAsync();
            return _mapper.Map<IEnumerable<EntregaResponseDto>>(entregas);
        }

        public async Task<IEnumerable<EntregaResponseDto>> GetEntregasByActividadAsync(int actividadId)
        {
            var entregas = await _repository.GetAllRepositoryAsync()
                .Include(e => e.Actividad)
                .Include(e => e.Alumno)
                .Where(e => e.ActividadId == actividadId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<EntregaResponseDto>>(entregas);
        }

        public async Task<IEnumerable<EntregaResponseDto>> GetEntregasByAlumnoAsync(int alumnoId)
        {
            var entregas = await _repository.GetAllRepositoryAsync()
                .Include(e => e.Actividad)
                .Include(e => e.Alumno)
                .Where(e => e.AlumnoId == alumnoId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<EntregaResponseDto>>(entregas);
        }

        public async Task<IEnumerable<EntregaResponseDto>> GetEntregasByCursoAsync(int cursoId)
        {
            var entregas = await _repository.GetAllRepositoryAsync()
                .Include(e => e.Actividad)
                .Include(e => e.Alumno)
                .Where(e => e.Actividad!.CursoId == cursoId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<EntregaResponseDto>>(entregas);
        }

        public async Task<EntregaResponseDto> GetEntregaAsync(int id)
        {
            var entrega = await _repository.GetByIdWithIncludesAsync(
                query => query
                    .Include(e => e.Actividad)
                    .Include(e => e.Alumno),
                id
            );

            if (entrega == null)
                throw new NotFoundException($"Entrega con Id {id} no encontrada.");

            return _mapper.Map<EntregaResponseDto>(entrega);
        }

        public async Task<EntregaResponseDto> CreateEntregaAsync(EntregaCreateDto dto)
        {
            var actividad = await _actividadRepository.GetByIdRepositoryAsync(dto.ActividadId);
            if (actividad == null)
                throw new BadRequestException("La actividad especificada no existe.");

            var alumno = await _alumnoRepository.GetByIdRepositoryAsync(dto.AlumnoId);
            if (alumno == null)
                throw new BadRequestException("El alumno especificado no existe.");

            // Verificar si ya existe la entrega
            var existingEntrega = await _repository.GetAllRepositoryAsync()
                .FirstOrDefaultAsync(e => e.ActividadId == dto.ActividadId && e.AlumnoId == dto.AlumnoId);

            if (existingEntrega != null)
                throw new BadRequestException("Ya existe una entrega de este alumno para esta actividad.");

            var entity = _mapper.Map<Entrega>(dto);
            
            // Convertir FechaEntrega a UTC para PostgreSQL
            if (entity.FechaEntrega.Kind == DateTimeKind.Unspecified)
                entity.FechaEntrega = DateTime.SpecifyKind(entity.FechaEntrega, DateTimeKind.Utc);
            
            var result = await _repository.AddRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            result.Actividad = actividad;
            result.Alumno = alumno;
            return _mapper.Map<EntregaResponseDto>(result);
        }

        public async Task<EntregaResponseDto?> PatchEntregaAsync(int id, JsonPatchDocument<EntregaPatchDto> patchDoc)
        {
            var entity = await _repository.GetByIdWithIncludesAsync(
                query => query
                    .Include(e => e.Actividad)
                    .Include(e => e.Alumno),
                id
            );

            if (entity == null)
                throw new NotFoundException($"Entrega con Id {id} no encontrada.");

            var patchDto = _mapper.Map<EntregaPatchDto>(entity);
            patchDoc.ApplyTo(patchDto);
            _mapper.Map(patchDto, entity);

            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<EntregaResponseDto>(entity);
        }

        public async Task DeleteEntregaAsync(int id)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Entrega con Id {id} no encontrada.");

            await _repository.DeleteRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
        }
    }
}
