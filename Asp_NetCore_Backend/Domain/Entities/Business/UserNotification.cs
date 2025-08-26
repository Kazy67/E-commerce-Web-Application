using Domain.Entities.Users;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities.Business
{
    public class UserNotification
    {
        [Key]
        public Guid UserNotificationId { get; set; }
        [Required]
        public Guid UserId { get; set; }
        public Guid NotificationId { get; set; }
        public bool IsRead { get; set; } = false;
        [ForeignKey("UserId")]
        public User User { get; set; }
        [ForeignKey("NotificationId")]
        public Notification Notification { get; set; }
    }
}
