namespace Application.Dtos.OrderDtos
{
    public class OrderDto
    {
        public string CustomerId { get; set; }
        public decimal TotalAmount { get; set; }
        public string ShippingAddress { get; set; }
    }
}
