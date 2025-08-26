using Domain.Entities.Users;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities.Orders
{
    public class CustomerCard
    {
        [Key]
        public Guid CardId { get; set; }
        [Required]
        public Guid CustomerId { get; set; }
        public string CardHolderName { get; set; }
        public string MaskedCardNumber { get; set; } //last 4 digits
        public string CardType { get; set; }
        public string ExpiryMonth { get; set; }
        public string ExpiryYear { get; set; }
        public string PaymentToken { get; set; }
        public string IsDefault { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        [ForeignKey("CustomerId")]
        public Customer Customer { get; set; }
    }
}
