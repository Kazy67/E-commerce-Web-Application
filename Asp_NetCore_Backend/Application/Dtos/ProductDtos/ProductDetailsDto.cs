namespace Application.Dtos.ProductDtos
{
    public class ProductDetailsDto
    {
        public string ProductId { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public decimal? DiscountPrice { get; set; }

        public int StockQuantity { get; set; }
        public int? SoldQuantity { get; set; }
        public bool isActive { get; set; }
        public Guid CategoryId { get; set; }

        public string? PrimaryImagePath { get; set; }
        public List<string>? ImagePaths { get; set; }
        public List<ProductVariantDto>? Variants { get; set; }

    }
}
