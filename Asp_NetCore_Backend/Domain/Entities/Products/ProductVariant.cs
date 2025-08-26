using System.ComponentModel.DataAnnotations;

namespace Domain.Entities.Products
{
    public class ProductVariant
    {
        [Key]
        public Guid VariantId { get; set; }
        public string? Color { get; set; }
        public string? Size { get; set; }
        public string? ImagePath { get; set; }
        public int? StockQuantity { get; set; }
        public int? SoldQuantity { get; set; } = 0;
        public bool? isArchived { get; set; } = false;
        [Required]
        public Guid ProductId { get; set; }
        public Product Product { get; set; }

    }
}
