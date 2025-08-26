using Application.Dtos.AuthDtos;
using Application.Dtos.CustomerDtos;

namespace Application.IServices
{
    public interface IAuthService
    {
        Task<AuthResponse> CreateNewCustomer(CreateCustomerDto customerDto);
        Task<AuthResponse> LoginUser(LoginDto loginDto);
    }
}
