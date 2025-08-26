using Application.Dtos.AuthDtos;
using Application.Dtos.CustomerDtos;
using Application.IServices;
using Domain.Entities.Users;
using Domain.Enums;
using Infrastructure.Data;
using Mapster;
using Microsoft.EntityFrameworkCore;
//https://localhost:7087/scalar/v1
namespace Infrastructure.Services
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly IJwtTokenService _jwtTokenService;
        public AuthService(AppDbContext context, IJwtTokenService jwtTokenService)
        {
            _context = context;
            _jwtTokenService = jwtTokenService;
        }
        public async Task<AuthResponse> CreateNewCustomer(CreateCustomerDto customerDto)
        {
            var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == customerDto.Email);
            if (existingUser != null)
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "This email is already exists"
                };
            }
            //we need transaction to commit both user and customer successfully 
            //if one fails we have to rollback the operation
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var hashedPassword = BCrypt.Net.BCrypt.HashPassword(customerDto.Password);

                //Maps dto => entity
                var user = customerDto.Adapt<User>();
                user.Role = UserRole.Customer;
                user.HashedPassword = hashedPassword;
                _context.Users.Add(user);
                var result1 = await _context.SaveChangesAsync();

                var customer = customerDto.Adapt<Customer>();
                customer.UserId = user.UserId;

                _context.Customers.Add(customer);
                var result2 = await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                var token = await _jwtTokenService.GenerateToken(user);
                if (result1 > 0 && result2 > 0)
                {
                    return new AuthResponse
                    {
                        Success = true,
                        Message = "Customer created successfully",
                        Token = token
                    };
                }
                return new AuthResponse
                {
                    Success = false,
                    Message = "Failed to create a customer"
                };
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return new AuthResponse
                {
                    Success = false,
                    Message = ex.Message,
                };
            }

        }

        public async Task<AuthResponse> LoginUser(LoginDto loginDto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == loginDto.Email);
            if (user == null)
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "this email is not registered, sign up first"
                };
            }
            var originalPassword = user.HashedPassword;
            var matchPasswords = BCrypt.Net.BCrypt.Verify(loginDto.Password, originalPassword);
            if (!matchPasswords)
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "Password is incorrect, try again"
                };
            }
            var token = await _jwtTokenService.GenerateToken(user);
            return new AuthResponse
            {
                Success = true,
                Message = "You signed in successfully",
                Token = token
            };
        }
    }
}
