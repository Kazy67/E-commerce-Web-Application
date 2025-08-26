namespace Application.Dtos.ProductDtos
{
    public class ProductVariantDto
    {
        public Guid VariantId { get; set; }
        public string Color { get; set; }
        public string Size { get; set; }
        public string ImagePath { get; set; }
        public int StockQuantity { get; set; }
        public int SoldQuantity { get; set; }
    }
}
