namespace Application.Dtos.OrderDtos
{
    public class SavedCardDto
    {
        public string CardId { get; set; }
        public string CardHolderName { get; set; }
        public string MaskedCardNumber { get; set; }
        public string CardType { get; set; }
        public string ExpiryMonth { get; set; }
        public string ExpiryYear { get; set; }
        public string PaymentToken { get; set; }
        public string isDefault { get; set; }
    }
}
