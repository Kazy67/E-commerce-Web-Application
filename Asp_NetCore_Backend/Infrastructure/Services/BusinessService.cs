using Application.Dtos.Business;
using Application.IServices;
using Domain.Entities.Business;
using Infrastructure.Data;
using Mapster;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class BusinessService : IBusinessService
    {
        private readonly AppDbContext _context;
        public BusinessService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<bool> CreateDailyActivity(DailyActivityDto activityDto, string userId)
        {
            var employeeId = await _context.Employees.Where(e => e.UserId.ToString() == userId).Select(e => e.EmployeeId).FirstOrDefaultAsync();
            if (employeeId == null)
            {
                return false;
            }
            var activity = activityDto.Adapt<DailyActivity>();
            activity.EmployeeId = employeeId;
            activity.IsReviewed = false;
            _context.DailyActivities.Add(activity);
            var result = await _context.SaveChangesAsync();
            return result > 0;
        }

        public async Task<bool> CreateMeeting(MeetingDto meetingDto)
        {
            var meeting = meetingDto.Adapt<Meeting>();
            var notificationDto = new CreateNotificationDto
            {
                Message = meetingDto.Title,
                Type = "Meeting",
            };
            var notificationId = await CreateNotification(notificationDto);
            var employees = await _context.Employees.ToListAsync();
            foreach (var employee in employees)
            {
                var userNotification = new UserNotification
                {
                    UserId = employee.UserId,
                    NotificationId = notificationId
                };
                _context.UserNotifications.Add(userNotification);
            }
            _context.Meetings.Add(meeting);
            var result = await _context.SaveChangesAsync();
            return result > 0;
        }

        public async Task<Guid> CreateNotification(CreateNotificationDto notificationDto)
        {
            var notification = notificationDto.Adapt<Notification>();
            _context.Notifications.Add(notification);
            await _context.SaveChangesAsync();
            var result = notification.NotificationId;
            return result;
        }

        public async Task<bool> DeleteDailyActivity(string activityId)
        {
            var activity = await _context.DailyActivities.Where(da => da.ActivityId.ToString() == activityId).FirstOrDefaultAsync();
            if (activity == null)
                return false;
            _context.DailyActivities.Remove(activity);
            var result = await _context.SaveChangesAsync();
            return result > 0;
        }

        public async Task<List<ActivityViewDto>> GetActivitiesByDate(string date)
        {
            var targetDate = DateTime.Parse(date);
            var activities = await _context.DailyActivities.Where(da => da.WorkDate == targetDate.Date).ToListAsync();
            if (activities == null || activities.Count == 0)
            {
                return null;
            }
            var employeeIds = activities.Select(activities => activities.EmployeeId).Distinct().ToList();
            var employees = await _context.Employees.Where(e => employeeIds.Contains(e.EmployeeId)).ToListAsync();
            var userIds = employees.Select(e => e.UserId).Distinct().ToList();
            var users = await _context.Users.Where(u => userIds.Contains(u.UserId)).ToListAsync();
            var activityViewDtos = new List<ActivityViewDto>();
            activityViewDtos = activities.Adapt<List<ActivityViewDto>>();
            int i = 0;
            foreach (var activity in activityViewDtos)
            {
                activity.UserName = users[i].UserName;
                activity.Position = employees.Where(e => e.EmployeeId.ToString() == activity.EmployeeId).Select(e => e.Position).FirstOrDefault();
                activity.Department = employees.Where(e => e.EmployeeId.ToString() == activity.EmployeeId).Select(e => e.Department).FirstOrDefault();
                i++;
            }
            return activityViewDtos;
        }

        public async Task<List<DailyActivityDto>> GetDailyActivityDtos(string userId)
        {
            var employee = await _context.Employees.FirstOrDefaultAsync(e => e.UserId.ToString() == userId);
            if (employee == null)
            {
                return new List<DailyActivityDto>();
            }
            var activities = await _context.DailyActivities.Where(a => a.EmployeeId == employee.EmployeeId).ToListAsync();
            if (activities == null || activities.Count == 0)
            {
                return new List<DailyActivityDto>();
            }
            var activityDtos = activities.Adapt<List<DailyActivityDto>>();
            return activityDtos;
        }

        public async Task<List<MeetingDto>> GetUpComingMeetings()
        {
            var meetings = await _context.Meetings.Where(m => m.StartTime >= DateTime.Now).ToListAsync();
            if (meetings == null || meetings.Count == 0)
            {
                return new List<MeetingDto>();
            }
            var meetingDtos = meetings.Adapt<List<MeetingDto>>();
            return meetingDtos;
        }

        public async Task<List<UserNotificationDto>> GetUserNotificationDtos(string userId)
        {
            var userNotifications = await _context.UserNotifications.Where(un => un.UserId.ToString() == userId && un.IsRead == false)
                .ToListAsync();
            if (userNotifications == null || userNotifications.Count == 0)
                return new List<UserNotificationDto>();
            var userNotificationDtos = userNotifications.Adapt<List<UserNotificationDto>>();
            return userNotificationDtos;
        }

        public async Task<bool> MarkActivityAsReviewed(string activityId)
        {
            var activity = await _context.DailyActivities.Where(a => a.ActivityId.ToString() == activityId).FirstOrDefaultAsync();
            if (activity == null)
                return false;
            activity.IsReviewed = true;
            _context.DailyActivities.Update(activity);
            var result = await _context.SaveChangesAsync();
            return result > 0;
        }

        public async Task<bool> MarkAllActivitiesAsReviewed(List<string> activityIds)
        {
            var activities = await _context.DailyActivities.Where(a => activityIds.Contains(a.ActivityId.ToString())).ToListAsync();
            foreach (var activity in activities)
            {
                activity.IsReviewed = true;
            }
            _context.DailyActivities.UpdateRange(activities);
            var result = await _context.SaveChangesAsync();
            return result > 0;
        }

        public async Task<bool> MarkNotificationsAsRead(List<string> notificationIds)
        {
            var unReadNotifications = await _context.UserNotifications.Where(un => notificationIds.Contains(un.UserNotificationId.ToString()))
                .ToListAsync();
            foreach (var notification in unReadNotifications)
            {
                notification.IsRead = true;
            }
            _context.UserNotifications.UpdateRange(unReadNotifications);
            var result = await _context.SaveChangesAsync();
            return result > 0;
        }

        public async Task<bool> UpdateDailyActivity(UpdateActivityDto activityDto)
        {
            var activity = await _context.DailyActivities.Where(a => a.ActivityId.ToString() == activityDto.ActivityId).FirstOrDefaultAsync();
            if (activity == null)
            {
                return false;
            }
            activity.HoursWorked = activityDto.HoursWorked;
            activity.Summary = activityDto.Summary;
            _context.DailyActivities.Update(activity);
            var result = await _context.SaveChangesAsync();
            return result > 0;
        }
    }
}
