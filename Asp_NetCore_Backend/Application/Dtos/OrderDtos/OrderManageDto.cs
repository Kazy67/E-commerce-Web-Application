namespace Application.Dtos.OrderDtos
{
    public class OrderManageDto
    {
        public string OrderId { get; set; }
        public string CustomerId { get; set; }
        public string CustomerName { get; set; }
        public string CustomerEmail { get; set; }
        public string CustomerPhone { get; set; }
        public string? ProfileImagePath { get; set; }
        public string OrderDate { get; set; }
        public string Status { get; set; }
        public decimal TotalAmount { get; set; }
        public string ShippingAddress { get; set; }
        public string TransactionId { get; set; }
        public List<OrderItemsDto> OrderItems { get; set; }
    }
}
