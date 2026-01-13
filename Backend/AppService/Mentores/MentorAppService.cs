using AutoMapper;
using DataAccess.Repository;
using Dtos.Mentores;
using Entities.Mentores;
using Entities.Users;
using AppService.Exceptions;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace AppService.Mentores
{
    public class MentorAppService : IMentorAppService
    {
        private readonly IRepository<Mentor> _repository;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IMapper _mapper;
        private const string DEFAULT_PASSWORD = "Temporal123!";

        public MentorAppService(IRepository<Mentor> repository, UserManager<ApplicationUser> userManager, IMapper mapper)
        {
            _repository = repository;
            _userManager = userManager;
            _mapper = mapper;
        }

        public async Task<IEnumerable<MentorResponseDto>> GetAllMentoresAsync()
        {
            var mentores = await _repository.GetAllRepositoryAsync()
                .Include(m => m.Cursos)
                .Include(m => m.User)
                .ToListAsync();
            return _mapper.Map<IEnumerable<MentorResponseDto>>(mentores);
        }

        public async Task<MentorResponseDto> GetMentorAsync(int id)
        {
            var mentor = await _repository.GetByIdWithIncludesAsync(
                query => query.Include(m => m.Cursos).Include(m => m.User),
                id
            );

            if (mentor == null)
                throw new NotFoundException($"Mentor con Id {id} no encontrado.");

            return _mapper.Map<MentorResponseDto>(mentor);
        }

        public async Task<MentorResponseDto> CreateMentorAsync(MentorCreateDto dto)
        {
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
                UserType = "Mentor",
                MustChangePassword = true
            };

            var createResult = await _userManager.CreateAsync(user, DEFAULT_PASSWORD);
            if (!createResult.Succeeded)
                throw new BadRequestException($"Error al crear usuario: {string.Join(", ", createResult.Errors.Select(e => e.Description))}");

            // Asignar rol de Mentor
            await _userManager.AddToRoleAsync(user, "Mentor");

            // Crear el mentor con el UserId vinculado
            var entity = _mapper.Map<Mentor>(dto);
            entity.UserId = user.Id;
            
            var result = await _repository.AddRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            result.User = user;
            return _mapper.Map<MentorResponseDto>(result);
        }

        public async Task<MentorResponseDto?> PatchMentorAsync(int id, JsonPatchDocument<MentorPatchDto> patchDoc)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Mentor con Id {id} no encontrado.");

            var patchDto = _mapper.Map<MentorPatchDto>(entity);
            patchDoc.ApplyTo(patchDto);
            _mapper.Map(patchDto, entity);

            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<MentorResponseDto>(entity);
        }

        public async Task<MentorResponseDto> UpdateMentorAsync(int id, MentorPatchDto dto)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Mentor con Id {id} no encontrado.");

            _mapper.Map(dto, entity);
            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<MentorResponseDto>(entity);
        }

        public async Task DeleteMentorAsync(int id)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Mentor con Id {id} no encontrado.");

            await _repository.DeleteRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
        }
    }
}
