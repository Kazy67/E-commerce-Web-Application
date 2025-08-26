namespace Application.Dtos.OrderDtos
{
    public class OrderItemsDto
    {
        public string OrderItemId { get; set; }
        public string OrderId { get; set; }
        public string ProductId { get; set; }
        public string? VariantId { get; set; }
        public string ProductName { get; set; }
        public string? Color { get; set; }
        public string? Size { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public string? ImagePath { get; set; }
    }
}

