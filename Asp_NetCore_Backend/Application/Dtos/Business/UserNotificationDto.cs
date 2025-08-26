namespace Application.Dtos.Business
{
    public class UserNotificationDto
    {
        public string UserNotificationId { get; set; }
        public string UserId { get; set; }
        public bool IsRead { get; set; }
    }
}
