using Application.Dtos.UserDtos;
using Application.IServices;
using Infrastructure.Data;

namespace Infrastructure.Services
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _context;
        public UserService(AppDbContext context)
        {
            _context = context;
        }
        public UserRoleDto SendUserRole(string userId)
        {
            var role = _context.Users.Where(u => u.UserId.ToString() == userId).Select(u => u.Role.ToString()).FirstOrDefault();
            var userRoleDto = new UserRoleDto
            {
                UserId = userId,
                UserRole = role
            };
            return userRoleDto;
        }
    }
}
