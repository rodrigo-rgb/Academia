using AutoMapper;
using DataAccess.Repository;
using Dtos.Asistencias;
using Entities.Asistencias;
using Entities.Alumno;
using Entities.Sesiones;
using AppService.Exceptions;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.EntityFrameworkCore;

namespace AppService.Asistencias
{
    public class AsistenciaAppService : IAsistenciaAppService
    {
        private readonly IRepository<Asistencia> _repository;
        private readonly IRepository<Alumno> _alumnoRepository;
        private readonly IRepository<Sesion> _sesionRepository;
        private readonly IMapper _mapper;

        public AsistenciaAppService(
            IRepository<Asistencia> repository,
            IRepository<Alumno> alumnoRepository,
            IRepository<Sesion> sesionRepository,
            IMapper mapper)
        {
            _repository = repository;
            _alumnoRepository = alumnoRepository;
            _sesionRepository = sesionRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<AsistenciaResponseDto>> GetAllAsistenciasAsync()
        {
            var asistencias = await _repository.GetAllRepositoryAsync()
                .Include(a => a.Sesion)
                .Include(a => a.Alumno)
                .ToListAsync();
            return _mapper.Map<IEnumerable<AsistenciaResponseDto>>(asistencias);
        }

        public async Task<IEnumerable<AsistenciaResponseDto>> GetAsistenciasBySesionAsync(int sesionId)
        {
            var asistencias = await _repository.GetAllRepositoryAsync()
                .Include(a => a.Sesion)
                .Include(a => a.Alumno)
                .Where(a => a.SesionId == sesionId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<AsistenciaResponseDto>>(asistencias);
        }

        public async Task<IEnumerable<AsistenciaResponseDto>> GetAsistenciasByAlumnoAsync(int alumnoId)
        {
            var asistencias = await _repository.GetAllRepositoryAsync()
                .Include(a => a.Sesion)
                .Include(a => a.Alumno)
                .Where(a => a.AlumnoId == alumnoId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<AsistenciaResponseDto>>(asistencias);
        }

        public async Task<IEnumerable<AsistenciaResponseDto>> GetAsistenciasByCursoAsync(int cursoId)
        {
            var asistencias = await _repository.GetAllRepositoryAsync()
                .Include(a => a.Sesion)
                .Include(a => a.Alumno)
                .Where(a => a.Sesion!.CursoId == cursoId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<AsistenciaResponseDto>>(asistencias);
        }

        public async Task<AsistenciaResponseDto> GetAsistenciaAsync(int id)
        {
            var asistencia = await _repository.GetByIdWithIncludesAsync(
                query => query
                    .Include(a => a.Sesion)
                    .Include(a => a.Alumno),
                id
            );

            if (asistencia == null)
                throw new NotFoundException($"Asistencia con Id {id} no encontrada.");

            return _mapper.Map<AsistenciaResponseDto>(asistencia);
        }

        public async Task<AsistenciaResponseDto> CreateAsistenciaAsync(AsistenciaCreateDto dto)
        {
            var sesion = await _sesionRepository.GetByIdRepositoryAsync(dto.SesionId);
            if (sesion == null)
                throw new BadRequestException("La sesión especificada no existe.");

            var alumno = await _alumnoRepository.GetByIdRepositoryAsync(dto.AlumnoId);
            if (alumno == null)
                throw new BadRequestException("El alumno especificado no existe.");

            // Verificar si ya existe la asistencia
            var existingAsistencia = await _repository.GetAllRepositoryAsync()
                .FirstOrDefaultAsync(a => a.SesionId == dto.SesionId && a.AlumnoId == dto.AlumnoId);

            if (existingAsistencia != null)
                throw new BadRequestException("Ya existe un registro de asistencia para este alumno en esta sesión.");

            var entity = _mapper.Map<Asistencia>(dto);
            var result = await _repository.AddRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            result.Sesion = sesion;
            result.Alumno = alumno;
            return _mapper.Map<AsistenciaResponseDto>(result);
        }

        public async Task<IEnumerable<AsistenciaResponseDto>> CreateAsistenciasBulkAsync(AsistenciaBulkCreateDto dto)
        {
            var sesion = await _sesionRepository.GetByIdRepositoryAsync(dto.SesionId);
            if (sesion == null)
                throw new BadRequestException("La sesión especificada no existe.");

            var resultList = new List<Asistencia>();

            using var transaction = await _repository.BeginTransactionAsync();
            try
            {
                foreach (var asistenciaDto in dto.Asistencias)
                {
                    var alumno = await _alumnoRepository.GetByIdRepositoryAsync(asistenciaDto.AlumnoId);
                    if (alumno == null)
                        continue;

                    // Verificar si ya existe
                    var existing = await _repository.GetAllRepositoryAsync()
                        .FirstOrDefaultAsync(a => a.SesionId == dto.SesionId && a.AlumnoId == asistenciaDto.AlumnoId);

                    if (existing != null)
                    {
                        existing.Presente = asistenciaDto.Presente;
                        existing.Observaciones = asistenciaDto.Observaciones;
                        await _repository.UpdateRepositoryAsync(existing);
                        existing.Alumno = alumno;
                        existing.Sesion = sesion;
                        resultList.Add(existing);
                    }
                    else
                    {
                        var entity = new Asistencia
                        {
                            SesionId = dto.SesionId,
                            AlumnoId = asistenciaDto.AlumnoId,
                            Presente = asistenciaDto.Presente,
                            Observaciones = asistenciaDto.Observaciones
                        };
                        await _repository.AddRepositoryAsync(entity);
                        entity.Alumno = alumno;
                        entity.Sesion = sesion;
                        resultList.Add(entity);
                    }
                }

                await _repository.SaveChangesAsync();
                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }

            return _mapper.Map<IEnumerable<AsistenciaResponseDto>>(resultList);
        }

        public async Task<AsistenciaResponseDto?> PatchAsistenciaAsync(int id, JsonPatchDocument<AsistenciaPatchDto> patchDoc)
        {
            var entity = await _repository.GetByIdWithIncludesAsync(
                query => query
                    .Include(a => a.Sesion)
                    .Include(a => a.Alumno),
                id
            );

            if (entity == null)
                throw new NotFoundException($"Asistencia con Id {id} no encontrada.");

            var patchDto = _mapper.Map<AsistenciaPatchDto>(entity);
            patchDoc.ApplyTo(patchDto);
            _mapper.Map(patchDto, entity);

            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<AsistenciaResponseDto>(entity);
        }

        public async Task DeleteAsistenciaAsync(int id)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Asistencia con Id {id} no encontrada.");

            await _repository.DeleteRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
        }
    }
}
