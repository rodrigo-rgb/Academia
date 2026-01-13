using AutoMapper;
using DataAccess.Repository;
using Dtos.Escuelas;
using Entities.Escuelas;
using AppService.Exceptions;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.EntityFrameworkCore;

namespace AppService.Escuelas
{
    public class EscuelaAppService : IEscuelaAppService
    {
        private readonly IRepository<Escuela> _repository;
        private readonly IMapper _mapper;

        public EscuelaAppService(IRepository<Escuela> repository, IMapper mapper)
        {
            _repository = repository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<EscuelaResponseDto>> GetAllEscuelasAsync()
        {
            var escuelas = await _repository.GetAllRepositoryAsync()
                .Include(e => e.Alumnos)
                .ToListAsync();
            return _mapper.Map<IEnumerable<EscuelaResponseDto>>(escuelas);
        }

        public async Task<EscuelaResponseDto> GetEscuelaAsync(int id)
        {
            var escuela = await _repository.GetByIdWithIncludesAsync(
                query => query.Include(e => e.Alumnos),
                id
            );

            if (escuela == null)
                throw new NotFoundException($"Escuela con Id {id} no encontrada.");

            return _mapper.Map<EscuelaResponseDto>(escuela);
        }

        public async Task<EscuelaResponseDto> CreateEscuelaAsync(EscuelaCreateDto dto)
        {
            var entity = _mapper.Map<Escuela>(dto);
            var result = await _repository.AddRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
            return _mapper.Map<EscuelaResponseDto>(result);
        }

        public async Task<EscuelaResponseDto?> PatchEscuelaAsync(int id, JsonPatchDocument<EscuelaPatchDto> patchDoc)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Escuela con Id {id} no encontrada.");

            var patchDto = _mapper.Map<EscuelaPatchDto>(entity);
            patchDoc.ApplyTo(patchDto);
            _mapper.Map(patchDto, entity);

            await _repository.UpdateRepositoryAsync(entity);
            await _repository.SaveChangesAsync();

            return _mapper.Map<EscuelaResponseDto>(entity);
        }

        public async Task DeleteEscuelaAsync(int id)
        {
            var entity = await _repository.GetByIdRepositoryAsync(id);
            if (entity == null)
                throw new NotFoundException($"Escuela con Id {id} no encontrada.");

            await _repository.DeleteRepositoryAsync(entity);
            await _repository.SaveChangesAsync();
        }
    }
}
