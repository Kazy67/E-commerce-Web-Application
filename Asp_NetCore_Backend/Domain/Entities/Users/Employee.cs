using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities.Users
{
    public class Employee
    {
        [Key]
        public Guid EmployeeId { get; set; }
        [Required]
        public Guid UserId { get; set; }
        [Required]
        [Column(TypeName = "nvarchar(20)")]
        public string PhoneNumber { get; set; }
        [Column(TypeName = "nvarchar(255)")]
        public string? Address { get; set; }
        [Column(TypeName = "nvarchar(30)")]
        public string? Position { get; set; }
        [Column(TypeName = "nvarchar(30)")]
        public string? Department { get; set; }
        public DateTime HireDate { get; set; } = DateTime.Now;
        public bool isActive { get; set; } = true;

        [ForeignKey("UserId")]
        public User User { get; set; }
    }
}
