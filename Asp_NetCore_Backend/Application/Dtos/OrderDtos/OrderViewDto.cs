namespace Application.Dtos.OrderDtos
{
    public class OrderViewDto
    {
        public string OrderId { get; set; }
        public string OrderDate { get; set; }
        public string Status { get; set; }
        public string TotalAmount { get; set; }
        public string ShippingAddress { get; set; }
        public List<OrderItemsDto> OrderItems { get; set; }
    }
}
