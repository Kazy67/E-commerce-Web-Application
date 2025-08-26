using Microsoft.AspNetCore.Http;

namespace Application.Dtos.ProductDtos
{
    public class CategoryDto
    {
        public string Name { get; set; }
        public string Description { get; set; }
        public IFormFile? File { get; set; }
        public IFormFile? IconFile { get; set; }
    }
}
