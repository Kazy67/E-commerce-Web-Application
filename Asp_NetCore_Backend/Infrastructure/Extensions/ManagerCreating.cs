using Domain.Entities.Users;
using Domain.Enums;
using Infrastructure.Data;

namespace Infrastructure.Extensions
{
    public static class ManagerCreating
    {

        public static async Task<string> SeedManager(AppDbContext _context)
        {
            var primaryManager = _context.Users.FirstOrDefault(u => u.Role == UserRole.Manager);
            if (primaryManager != null)
            {
                return "Manager exists";
            }
            var hashedPassword = BCrypt.Net.BCrypt.HashPassword("Kazy123.");
            var manager = new User
            {
                UserName = "Kazybek Kulmatov",
                Email = "kazy@mail.com",
                Role = UserRole.Manager,
                HashedPassword = hashedPassword,
            };
            _context.Users.Add(manager);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
                return "Manager created";
            return "Failed in creating manager";
        }
    }
}
