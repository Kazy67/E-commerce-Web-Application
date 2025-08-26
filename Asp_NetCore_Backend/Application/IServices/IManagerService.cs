using Application.Dtos.AuthDtos;
using Application.Dtos.EmployeeDtos;

namespace Application.IServices
{
    public interface IManagerService
    {
        Task<AuthResponse> CreateNewEmployee(CreateEmployeeDto employeeDto);
        Task<List<EmployeeInfoDto>> GetAllEmployees();
        Task<bool> InactiveEmployee(string employeeId);
        Task<EmployeeInfoDto> GetEmployeeById(string employeeId);
        Task<bool> PromoteEmployee(EmployeePromotionDto employeeDto);
    }
}
