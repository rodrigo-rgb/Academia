using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using System.Linq.Expressions;

namespace DataAccess.Repository
{
    public class Repository<TEntity> : IRepository<TEntity> where TEntity : class, new()
    {
        private readonly ApplicationDBContext _context;
        protected ApplicationDBContext Context => _context;

        public Repository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }

        public async Task<IDbContextTransaction> BeginTransactionAsync()
        {
            return await _context.Database.BeginTransactionAsync();
        }

        public virtual async Task<TEntity> AddRepositoryAsync(TEntity entity)
        {
            if (entity == null)
            {
                throw new ArgumentNullException($"{nameof(AddRepositoryAsync)} entity must not be null");
            }

            await _context.AddAsync(entity);
            return entity;
        }

        public virtual IQueryable<TEntity> GetAllRepositoryAsync()
        {
            return _context.Set<TEntity>();
        }

        public virtual async Task<TEntity?> GetByIdRepositoryAsync(params object[] keyValues)
        {
            if (keyValues == null || keyValues.Length == 0)
            {
                throw new ArgumentException("Debe proporcionar valores de clave para la búsqueda.");
            }

            return await _context.FindAsync<TEntity>(keyValues);
        }

        public Task<TEntity> UpdateRepositoryAsync(TEntity entity)
        {
            if (entity == null)
            {
                throw new ArgumentNullException($"{nameof(UpdateRepositoryAsync)} entity must not be null");
            }

            _context.Update(entity);
            return Task.FromResult(entity);
        }

        public Task DeleteRepositoryAsync(TEntity entity)
        {
            if (entity == null)
            {
                throw new ArgumentNullException($"{nameof(DeleteRepositoryAsync)} entity must not be null");
            }

            _context.Remove(entity);
            return Task.CompletedTask;
        }

        public virtual async Task<TEntity?> GetByIdWithIncludesAsync(
            Func<IQueryable<TEntity>, IQueryable<TEntity>> includeFunc,
            params object[] keyValues)
        {
            if (keyValues == null || keyValues.Length == 0)
                throw new ArgumentException("Se requieren valores de clave primaria.");

            IQueryable<TEntity> query = _context.Set<TEntity>();

            if (includeFunc != null)
                query = includeFunc(query);

            var keyProperties = _context.Model.FindEntityType(typeof(TEntity))!
                .FindPrimaryKey()!.Properties;

            if (keyValues.Length != keyProperties.Count)
                throw new ArgumentException("Número incorrecto de valores de clave.");

            var parameter = Expression.Parameter(typeof(TEntity), "e");
            Expression? predicate = null;

            for (int i = 0; i < keyProperties.Count; i++)
            {
                var keyProperty = keyProperties[i];
                var propertyAccess = Expression.Property(parameter, keyProperty.Name);
                var keyValue = Expression.Constant(keyValues[i]);
                var equals = Expression.Equal(propertyAccess, keyValue);

                predicate = predicate == null ? equals : Expression.AndAlso(predicate, equals);
            }

            var lambda = Expression.Lambda<Func<TEntity, bool>>(predicate!, parameter);

            return await query.FirstOrDefaultAsync(lambda);
        }
    }
}
