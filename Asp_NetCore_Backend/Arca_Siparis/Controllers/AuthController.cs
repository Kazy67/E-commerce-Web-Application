using Application.Dtos.AuthDtos;
using Application.Dtos.CustomerDtos;
using Application.IServices;
using Microsoft.AspNetCore.Mvc;

//https://localhost:7087/scalar/v1
namespace Arca_Siparis_API.Controllers
{
    [Route("[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }
        [HttpPost("create-customer")]
        public async Task<IActionResult> CreateCustomer(CreateCustomerDto customerDto)
        {
            var result = await _authService.CreateNewCustomer(customerDto);
            if (result.Success)
            {
                return Ok(new { message = result.Message, token = result.Token });
            }
            else
                return BadRequest(new { message = result.Message });
        }

        [HttpPost("sign-in")]
        public async Task<IActionResult> SignIn(LoginDto loginDto)
        {
            var result = await _authService.LoginUser(loginDto);
            if (result.Success)
            {
                return Ok(new { message = result.Message, token = result.Token });
            }
            else
            {
                return BadRequest(new { message = result.Message });
            }
        }
    }
}
