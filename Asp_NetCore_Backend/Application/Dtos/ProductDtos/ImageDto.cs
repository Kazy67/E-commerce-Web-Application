using Microsoft.AspNetCore.Http;

namespace Application.Dtos.ProductDtos
{
    public class ImageDto
    {
        public string? AltText { get; set; }
        public Guid ProductId { get; set; }
        public IFormFile File { get; set; }
        public bool IsPrimary { get; set; }
    }
}
