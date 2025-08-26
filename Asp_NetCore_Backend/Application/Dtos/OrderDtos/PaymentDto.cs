namespace Application.Dtos.OrderDtos
{
    public class PaymentDto
    {
        public string OrderId { get; set; }
        public string Amount { get; set; }
        public bool saveCard { get; set; }
        public string? CustomerId { get; set; }
        public string? CardHolderName { get; set; }
        public string? MaskedCardNumber { get; set; } // last 4 digits
        public string? CardType { get; set; }
        public string? ExpiryMonth { get; set; }
        public string? ExpiryYear { get; set; }
        public string? CardId { get; set; }
        public string? IsDefault { get; set; } // "true" or "false"
    }
}
