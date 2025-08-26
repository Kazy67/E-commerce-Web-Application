using System.ComponentModel.DataAnnotations;

namespace Domain.Entities.Business
{
    public class Notification
    {
        [Key]
        public Guid NotificationId { get; set; }
        [Required]
        public string Message { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsRead { get; set; } = false;
        [Required]
        public string Type { get; set; }
    }
}
