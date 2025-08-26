using Domain.Entities.Products;
using Domain.Entities.Users;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities.Orders
{
    public class BasketItem
    {
        [Key]
        public Guid BasketItemId { get; set; }
        [Required]
        public Guid CustomerId { get; set; }
        [Required]
        public Guid ProductId { get; set; }
        public Guid? VariantId { get; set; }
        public string ProductName { get; set; }
        public int Quantity { get; set; }
        [Column(TypeName = "decimal(15,2)")]
        public decimal Price { get; set; }
        [Column(TypeName = "decimal(20,2)")]
        public decimal TotalPrice { get; set; }
        public string? Color { get; set; }
        public string? Size { get; set; }
        public string? ImagePath { get; set; }
        public bool? Selected { get; set; } = true;
        [ForeignKey("CustomerId")]
        public Customer Customer { get; set; }
        [ForeignKey("ProductId")]
        public Product Product { get; set; }
        [ForeignKey("VariantId")]
        public ProductVariant Variant { get; set; }
    }
}
