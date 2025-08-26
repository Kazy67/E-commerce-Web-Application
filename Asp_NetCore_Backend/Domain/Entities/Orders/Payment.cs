using Domain.Enums;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities.Orders
{
    public class Payment
    {
        [Key]
        public Guid PaymentId { get; set; }
        public Guid? CardId { get; set; }
        [Required]
        public Guid OrderId { get; set; }
        [Column(TypeName = "decimal(20,2)")]
        public decimal Amount { get; set; }
        public PaymentStatus Status { get; set; }
        public string TransactionId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        [ForeignKey("CardId")]
        public CustomerCard CustomerCard { get; set; }

        [ForeignKey("OrderId")]
        public Order Order { get; set; }
    }
}
