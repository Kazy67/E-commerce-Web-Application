using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities.Users
{
    [Table("Customers")]
    public class Customer
    {
        [Key]
        public Guid CustomerId { get; set; }
        [Required]
        public Guid UserId { get; set; }
        [Column(TypeName = "nvarchar(20)")]
        [Required]
        public string PhoneNumber { get; set; }
        [Column(TypeName = "nvarchar(50)")]
        [Required]
        public string City { get; set; }
        [Required]
        public string District { get; set; }
        [Required]
        public string Neighborhood { get; set; }
        [Required]
        public string PostCode { get; set; }

        [Column(TypeName = "nvarchar(255)")]
        [Required]
        public string Address { get; set; }

        [ForeignKey("UserId")]
        public User User { get; set; }

    }
}
