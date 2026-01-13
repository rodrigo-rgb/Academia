using AutoMapper;
using DataAccess.Repository;
using Dtos.Inscripciones;
using Entities.Inscripciones;
using Entities.Alumno;
using Entities.Cursos;
using AppService.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace AppService.Inscripciones
{
    public class InscripcionAppService : IInscripcionAppService
    {
        private readonly IRepository<Inscripcion> _repository;
        private readonly IRepository<Alumno> _alumnoRepository;
        private readonly IRepository<Curso> _cursoRepository;
        private readonly IMapper _mapper;

        public InscripcionAppService(
            IRepository<Inscripcion> repository,
            IRepository<Alumno> alumnoRepository,
            IRepository<Curso> cursoRepository,
            IMapper mapper)
        {
            _repository = repository;
            _alumnoRepository = alumnoRepository;
            _cursoRepository = cursoRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<InscripcionResponseDto>> GetAllInscripcionesAsync()
        {
            var inscripciones = await _repository.GetAllRepositoryAsync()
                .Include(i => i.Alumno)
                    .ThenInclude(a => a!.Escuela)
                .Include(i => i.Curso)
                .ToListAsync();
            return _mapper.Map<IEnumerable<InscripcionResponseDto>>(inscripciones);
        }

        public async Task<IEnumerable<InscripcionResponseDto>> GetInscripcionesByCursoAsync(int cursoId)
        {
            var inscripciones = await _repository.GetAllRepositoryAsync()
                .Include(i => i.Alumno)
                    .ThenInclude(a => a!.Escuela)
                .Include(i => i.Curso)
                .Where(i => i.CursoId == cursoId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<InscripcionResponseDto>>(inscripciones);
        }

        public async Task<IEnumerable<InscripcionResponseDto>> GetInscripcionesByAlumnoAsync(int alumnoId)
        {
            var inscripciones = await _repository.GetAllRepositoryAsync()
                .Include(i => i.Alumno)
                    .ThenInclude(a => a!.Escuela)
                .Include(i => i.Curso)
                .Where(i => i.AlumnoId == alumnoId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<InscripcionResponseDto>>(inscripciones);
        }

        public async Task<InscripcionResponseDto> GetInscripcionAsync(int id)
        {
            var inscripcion = await _repository.GetByIdWithIncludesAsync(
                query => query
                    .Include(i => i.Alumno)
                        .ThenInclude(a => a!.Escuela)
                    .Include(i => i.Curso),
                id
            );

            if (inscripcion == null)
                throw new NotFoundException($"Inscripción con Id {id} no encontrada.");

            return _mapper.Map<InscripcionResponseDto>(inscripcion);
        }

        public async Task<InscripcionResponseDto> CreateInscripcionAsync(InscripcionCreateDto dto)
        {
            var alumno = await _alumnoRepository.GetByIdWithIncludesAsync(
                query => query.Include(a => a.Escuela),
                dto.AlumnoId
            );
            if (alumno == null)
                throw new BadRequestException("El alumno especificado no existe.");

            var curso = await _cursoRepository.GetByIdRepositoryAsync(dto.CursoId);
            if (curso == null)
                throw new BadRequestException("El curso especificado no existe.");

            // Verificar si ya existe la inscripción
            var existingInscripcion = await _repository.GetAllRepositoryAsync()
                .FirstOrDefaultAsync(i => i.AlumnoId == dto.AlumnoId && i.CursoId == dto.CursoId);

            if (existingInscripcion != null)
                throw new BadRequestException("El alumno ya está inscrito en este curso.");

            var entity = _mapper.Map<Inscripcion>(dto);
            
            // Convertir FechaInscripcion a UTC para PostgreSQL
            if (entity.FechaInscripcion.Kind == DateTimeKind.Unspecified)
                entity.FechaInscripcion = DateTime.SpecifyKind(entity.FechaInscripcion, DateTimeKind.Utc);
            
            var result = await _repository.AddRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            result.Alumno = alumno;
            result.Curso = curso;
            return _mapper.Map<InscripcionResponseDto>(result);
        }

        public async Task DeleteInscripcionAsync(int id)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Inscripción con Id {id} no encontrada.");

            await _repository.DeleteRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
        }
    }
}
