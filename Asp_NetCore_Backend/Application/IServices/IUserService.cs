using Application.Dtos.UserDtos;

namespace Application.IServices
{
    public interface IUserService
    {
        UserRoleDto SendUserRole(string userId);
    }
}
