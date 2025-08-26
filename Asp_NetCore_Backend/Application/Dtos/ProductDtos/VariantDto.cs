using Microsoft.AspNetCore.Http;

namespace Application.Dtos.ProductDtos
{
    public class VariantDto
    {
        public string Color { get; set; }
        public string Size { get; set; }
        public int StockQuantity { get; set; }
        public IFormFile File { get; set; }
        public Guid ProductId { get; set; }
    }
}
