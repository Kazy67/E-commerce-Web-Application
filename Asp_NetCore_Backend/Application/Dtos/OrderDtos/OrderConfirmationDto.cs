namespace Application.Dtos.OrderDtos
{
    public class OrderConfirmationDto
    {
        public string OrderId { get; set; }
        public string TransactionId { get; set; }
        public string EstimatedDelivery { get; set; }
        public List<COrderItemDto> OrderItems { get; set; }

    }
}
