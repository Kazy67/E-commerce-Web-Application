using Domain.Enums;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities.Users
{
    [Table("Users")]
    public class User
    {
        [Key]
        public Guid UserId { get; set; }
        [Column(TypeName = "nvarchar(50)")]
        [Required]
        public string UserName { get; set; }
        [Column(TypeName = "nvarchar(100)")]
        [Required]
        public string Email { get; set; }
        public string? ProfileImagePath { get; set; }
        public UserRole Role { get; set; }
        [Column(TypeName = "nvarchar(255)")]
        [Required]
        public string HashedPassword { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
