using Microsoft.AspNetCore.Http;

namespace Application.Dtos.ProductDtos
{
    public class UpdateVariantDto
    {
        public string VariantId { get; set; }
        public string? Color { get; set; }
        public string? Size { get; set; }
        public IFormFile? VariantImage { get; set; }
        public int? StockQuantity { get; set; }
    }
}
