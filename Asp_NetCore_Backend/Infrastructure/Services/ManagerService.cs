using Application.Dtos.AuthDtos;
using Application.Dtos.EmployeeDtos;
using Application.IServices;
using Domain.Entities.Users;
using Domain.Enums;
using Infrastructure.Data;
using Mapster;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class ManagerService : IManagerService
    {
        private readonly AppDbContext _context;
        private readonly IJwtTokenService _jwtTokenService;

        public ManagerService(AppDbContext context, IJwtTokenService jwtTokenService)
        {
            _context = context;
            _jwtTokenService = jwtTokenService;
        }

        public async Task<AuthResponse> CreateNewEmployee(CreateEmployeeDto employeeDto)
        {
            var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == employeeDto.Email);
            if (existingUser != null)
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "This email is already registered"
                };
            }
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var hashedPassword = BCrypt.Net.BCrypt.HashPassword(employeeDto.Password);
                var user = employeeDto.Adapt<User>();
                user.Role = UserRole.Employee;
                user.HashedPassword = hashedPassword;
                _context.Users.Add(user);
                var result1 = await _context.SaveChangesAsync();

                var employee = employeeDto.Adapt<Employee>();
                employee.UserId = user.UserId;
                _context.Employees.Add(employee);
                var result2 = await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                var token = await _jwtTokenService.GenerateToken(user);
                if (result1 > 0 && result2 > 0)
                {
                    return new AuthResponse
                    {
                        Success = true,
                        Message = "Employee created successfully",
                        Token = token
                    };
                }
                return new AuthResponse
                {
                    Success = false,
                    Message = "Failed to create an employee"
                };
            }
            catch (Exception ex)
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = ex.Message
                };
            }
        }

        public async Task<List<EmployeeInfoDto>> GetAllEmployees()
        {
            var users = await _context.Users.Where(u => u.Role == UserRole.Employee).ToListAsync();
            if (users == null || users.Count == 0)
            {
                return null;
            }
            var employees = await _context.Employees.ToListAsync();
            if (employees == null || employees.Count == 0)
            {
                return null;
            }

            var employeeDtos = employees.Adapt<List<EmployeeInfoDto>>();
            int index = 0;
            foreach (var employee in employees)
            {
                employeeDtos[index].IsActive = employee.isActive;
                index++;
            }
            int index2 = 0;
            foreach (var user in users)
            {
                employeeDtos[index2].UserName = user.UserName;
                employeeDtos[index2].Email = user.Email;
                employeeDtos[index2].ProfileImagePath = user.ProfileImagePath;
                index2++;
            }
            return employeeDtos;
        }

        public async Task<EmployeeInfoDto> GetEmployeeById(string employeeId)
        {

            var employee = await _context.Employees.FirstOrDefaultAsync(e => e.EmployeeId.ToString() == employeeId);
            if (employee == null)
            {
                return null;
            }
            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == employee.UserId);
            var employeeInfo = employee.Adapt<EmployeeInfoDto>();
            employeeInfo.IsActive = employee.isActive;
            employeeInfo.UserName = user.UserName;
            employeeInfo.Email = user.Email;
            employeeInfo.ProfileImagePath = user.ProfileImagePath;
            return employeeInfo;
        }

        public async Task<bool> InactiveEmployee(string employeeId)
        {
            var employee = await _context.Employees.FirstOrDefaultAsync(e => e.EmployeeId.ToString() == employeeId);
            if (employee == null)
                return false;
            employee.isActive = false;
            _context.Employees.Update(employee);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> PromoteEmployee(EmployeePromotionDto employeeDto)
        {
            var employee = await _context.Employees.FirstOrDefaultAsync(e => e.EmployeeId.ToString() == employeeDto.EmployeeId);
            if (employee == null)
            {
                return false;
            }
            if (employeeDto.Department != null && employeeDto.Department != employee.Department)
            {
                employee.Department = employeeDto.Department;
            }
            if (employeeDto.Position != null && employeeDto.Position != employee.Position)
            {
                employee.Position = employeeDto.Position;
            }
            _context.Employees.Update(employee);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
