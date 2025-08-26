namespace Application.Dtos.OrderDtos
{
    public class BasketItemDto
    {
        public string? BasketItemId { get; set; }
        public string ProductId { get; set; }
        public string? VariantId { get; set; }
        public string ProductName { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public decimal TotalPrice { get; set; }
        public string? Color { get; set; }
        public string? Size { get; set; }
        public string? ImagePath { get; set; }
        public bool Selected { get; set; }
    }
}
