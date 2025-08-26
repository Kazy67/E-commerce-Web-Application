namespace Application.Dtos.ProductDtos
{
    public class RelatedVariantDto
    {
        public string VariantId { get; set; }
        public string ProductId { get; set; }
        public string? Color { get; set; }
        public string? Size { get; set; }
        public int? StockQuantity { get; set; }
        public int? SoldQuantity { get; set; }
    }
}
