namespace Application.Dtos.OrderDtos
{
    public class OrderInvoiceDto
    {
        public string OrderId { get; set; }
        public string OrderDate { get; set; }
        public string EstimatedDeliveryDate { get; set; }
        public string TransactionId { get; set; }
        public string UserName { get; set; }
        public string Address { get; set; }
        public string TotalAmount { get; set; }
        public List<COrderItemDto> OrderItems { get; set; }
    }
}
