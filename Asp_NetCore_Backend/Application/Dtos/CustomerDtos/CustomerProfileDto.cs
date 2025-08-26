using Microsoft.AspNetCore.Http;

namespace Application.Dtos.CustomerDtos
{
    public class CustomerProfileDto
    {
        public string? UserName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public IFormFile? ProfileImage { get; set; }
        public string? Password { get; set; }
    }
}
