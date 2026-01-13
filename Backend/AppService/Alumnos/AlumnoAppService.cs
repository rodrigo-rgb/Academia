using AutoMapper;
using DataAccess.Repository;
using Dtos.Alumnos;
using Entities.Alumno;
using Entities.Escuelas;
using Entities.Users;
using AppService.Exceptions;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace AppService.Alumnos
{
    public class AlumnoAppService : IAlumnoAppService
    {
        private readonly IRepository<Alumno> _repository;
        private readonly IRepository<Escuela> _escuelaRepository;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IMapper _mapper;
        private const string DEFAULT_PASSWORD = "Temporal123!";

        public AlumnoAppService(
            IRepository<Alumno> repository, 
            IRepository<Escuela> escuelaRepository, 
            UserManager<ApplicationUser> userManager,
            IMapper mapper)
        {
            _repository = repository;
            _escuelaRepository = escuelaRepository;
            _userManager = userManager;
            _mapper = mapper;
        }

        public async Task<IEnumerable<AlumnoResponseDto>> GetAllAlumnosAsync()
        {
            var alumnos = await _repository.GetAllRepositoryAsync()
                .Include(a => a.Escuela)
                .Include(a => a.User)
                .ToListAsync();
            return _mapper.Map<IEnumerable<AlumnoResponseDto>>(alumnos);
        }

        public async Task<IEnumerable<AlumnoResponseDto>> GetAlumnosByEscuelaAsync(int escuelaId)
        {
            var alumnos = await _repository.GetAllRepositoryAsync()
                .Include(a => a.Escuela)
                .Include(a => a.User)
                .Where(a => a.EscuelaId == escuelaId)
                .ToListAsync();
            return _mapper.Map<IEnumerable<AlumnoResponseDto>>(alumnos);
        }

        public async Task<AlumnoResponseDto> GetAlumnoAsync(int id)
        {
            var alumno = await _repository.GetByIdWithIncludesAsync(
                query => query.Include(a => a.Escuela).Include(a => a.User),
                id
            );

            if (alumno == null)
                throw new NotFoundException($"Alumno con Id {id} no encontrado.");

            return _mapper.Map<AlumnoResponseDto>(alumno);
        }

        public async Task<AlumnoResponseDto> CreateAlumnoAsync(AlumnoCreateDto dto)
        {
            var escuela = await _escuelaRepository.GetByIdRepositoryAsync(dto.EscuelaId);
            if (escuela == null)
                throw new BadRequestException("La escuela especificada no existe.");

            // Verificar si ya existe un usuario con ese email
            var existingUser = await _userManager.FindByEmailAsync(dto.Email);
            if (existingUser != null)
                throw new BadRequestException("Ya existe un usuario con ese correo electrónico.");

            // Crear el usuario automáticamente
            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                EmailConfirmed = true,
                UserType = "Alumno",
                MustChangePassword = true
            };

            var createResult = await _userManager.CreateAsync(user, DEFAULT_PASSWORD);
            if (!createResult.Succeeded)
                throw new BadRequestException($"Error al crear usuario: {string.Join(", ", createResult.Errors.Select(e => e.Description))}");

            // Asignar rol de Alumno
            await _userManager.AddToRoleAsync(user, "Alumno");

            // Crear el alumno con el UserId vinculado
            var entity = _mapper.Map<Alumno>(dto);
            entity.UserId = user.Id;
            
            var result = await _repository.AddRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            result.Escuela = escuela;
            result.User = user;
            return _mapper.Map<AlumnoResponseDto>(result);
        }

        public async Task<AlumnoResponseDto?> PatchAlumnoAsync(int id, JsonPatchDocument<AlumnoPatchDto> patchDoc)
        {
            var entity = await _repository.GetByIdWithIncludesAsync(
                query => query.Include(a => a.Escuela),
                id
            );

            if (entity == null)
                throw new NotFoundException($"Alumno con Id {id} no encontrado.");

            var patchDto = _mapper.Map<AlumnoPatchDto>(entity);
            patchDoc.ApplyTo(patchDto);
            _mapper.Map(patchDto, entity);

            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<AlumnoResponseDto>(entity);
        }

        public async Task<AlumnoResponseDto> UpdateAlumnoAsync(int id, AlumnoPatchDto dto)
        {
            var entity = await _repository.GetByIdWithIncludesAsync(
                query => query.Include(a => a.Escuela),
                id
            );

            if (entity == null)
                throw new NotFoundException($"Alumno con Id {id} no encontrado.");

            _mapper.Map(dto, entity);
            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<AlumnoResponseDto>(entity);
        }

        public async Task DeleteAlumnoAsync(int id)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Alumno con Id {id} no encontrado.");

            await _repository.DeleteRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
        }
    }
}
