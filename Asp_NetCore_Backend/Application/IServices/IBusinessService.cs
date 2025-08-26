using Application.Dtos.Business;

namespace Application.IServices
{
    public interface IBusinessService
    {
        Task<bool> CreateMeeting(MeetingDto meetingDto);
        Task<List<MeetingDto>> GetUpComingMeetings();
        Task<List<UserNotificationDto>> GetUserNotificationDtos(string userId);
        Task<bool> MarkNotificationsAsRead(List<string> notificationIds);
        Task<bool> CreateDailyActivity(DailyActivityDto activityDto, string userId);
        Task<List<DailyActivityDto>> GetDailyActivityDtos(string userId);
        Task<bool> UpdateDailyActivity(UpdateActivityDto activityDto);
        Task<bool> DeleteDailyActivity(string activityId);
        Task<List<ActivityViewDto>> GetActivitiesByDate(string date);
        Task<bool> MarkActivityAsReviewed(string activityId);
        Task<bool> MarkAllActivitiesAsReviewed(List<string> activityIds);
    }
}
