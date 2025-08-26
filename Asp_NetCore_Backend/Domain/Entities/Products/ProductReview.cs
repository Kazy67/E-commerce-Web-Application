using Domain.Entities.Users;
using System.ComponentModel.DataAnnotations;

namespace Domain.Entities.Products
{
    public class ProductReview
    {
        [Key]
        public Guid ReviewId { get; set; }
        [Required]
        [Range(1, 5)]
        public int Rating { get; set; }
        public string? Comment { get; set; }
        public DateTime ReviewDate { get; set; } = DateTime.Now;
        public Guid ProductId { get; set; }
        public Product Product { get; set; }
        public Guid CustomerId { get; set; }
        public Customer Customer { get; set; }
    }
}
