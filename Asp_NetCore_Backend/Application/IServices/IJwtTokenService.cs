using Domain.Entities.Users;

namespace Application.IServices
{
    public interface IJwtTokenService
    {
        Task<string> GenerateToken(User user);
    }
}
