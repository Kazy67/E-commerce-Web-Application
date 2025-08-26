using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities.Products
{
    public class Product
    {
        [Key]
        public Guid ProductId { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; }

        [Required]
        [StringLength(1000)]
        public string Description { get; set; }

        [Column(TypeName = "decimal(15,2)")]
        public decimal Price { get; set; }

        [Column(TypeName = "decimal(15,2)")]
        public decimal? DiscountPrice { get; set; }

        public int StockQuantity { get; set; }

        public int? SoldQuantity { get; set; } = 0;

        public bool isActive { get; set; } = true;
        public bool? isArchived { get; set; } = false;

        public DateTime CreatedDateTime { get; set; } = DateTime.Now;

        public DateTime? LastUpdatedDateTime { get; set; }

        [ForeignKey("Category")]
        public Guid CategoryId { get; set; }

        public Category Category { get; set; }

        public ICollection<ProductImage> Images { get; set; }
        public ICollection<ProductVariant> Variants { get; set; }
        public ICollection<ProductReview> Reviews { get; set; }
    }
}
