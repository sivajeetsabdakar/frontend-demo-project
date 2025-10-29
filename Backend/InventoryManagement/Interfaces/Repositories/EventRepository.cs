using InventoryManagement.EF;
using InventoryManagement.Models;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.Interfaces.Repositories
{
    public class EventRepository : IEventRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly DbSet<Event> _events;

        public EventRepository(ApplicationDbContext context)
        {
            _context = context;
            _events = _context.Set<Event>();
        }

        public async Task<IEnumerable<Event>> GetAllAsync()
        {
            return await _events.AsNoTracking().ToListAsync();
        }

        public async Task<Event?> GetByIdAsync(int id)
        {
            return await _events.FindAsync(id);
        }

        public async Task AddAsync(Event ev)
        {
            await _events.AddAsync(ev);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Event ev)
        {
            _events.Update(ev);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var ev = await GetByIdAsync(id);
            if (ev != null)
            {
                _events.Remove(ev);
                await _context.SaveChangesAsync();
            }
        }
    }

}
