using System.ComponentModel.DataAnnotations;

namespace Domain.Entities.Products
{
    public class ProductImage
    {
        [Key]
        public Guid ImageId { get; set; }
        [Required]
        public string ImagePath { get; set; }
        public string AltText { get; set; }
        public bool IsPrimary { get; set; } = false;
        [Required]
        public Guid ProductId { get; set; }
        public Product Product { get; set; }
    }
}
