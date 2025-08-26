using System.ComponentModel.DataAnnotations;

namespace Domain.Entities.Products
{
    public class Category
    {
        [Key]
        public Guid CategoryId { get; set; }
        [Required]
        [StringLength(50)]
        public string Name { get; set; }
        [StringLength(1000)]
        public string Description { get; set; }
        public string ImagePath { get; set; }
        public string IconPath { get; set; }
        public ICollection<Product> Products { get; set; }
    }
}
