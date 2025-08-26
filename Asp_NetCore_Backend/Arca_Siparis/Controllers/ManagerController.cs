using Application.Dtos.Business;
using Application.Dtos.EmployeeDtos;
using Application.IServices;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Data.Common;

namespace Arca_Siparis_API.Controllers
{
    [Route("[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [Authorize(Roles = "Manager")]
    public class ManagerController : ControllerBase
    {
        private readonly IManagerService _managerService;
        private readonly IBusinessService _businessService;
        public ManagerController(IManagerService managerService, IBusinessService businessService)
        {
            this._managerService = managerService;
            this._businessService = businessService;
        }
        [HttpPost("create-employee")]
        public async Task<IActionResult> CreateNewEmployee(CreateEmployeeDto employeeDto)
        {
            var response = await _managerService.CreateNewEmployee(employeeDto);
            if (response.Success)
            {
                return Ok(new { message = response.Message, token = response.Token });
            }
            return BadRequest(new { message = response.Message, token = response.Token });
        }

        [HttpGet("get-all-employees")]
        public async Task<IActionResult> GetAllEmployees()
        {
            try
            {
                var employeeDtos = await _managerService.GetAllEmployees();
                if (employeeDtos == null)
                {
                    return Ok(new List<EmployeeInfoDto>());
                }
                return Ok(employeeDtos);
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching employees", error = ex.Message });
            }
        }

        [HttpPost("inactive-employee")]
        public async Task<IActionResult> InactiveEmployee([FromQuery] string employeeId)
        {
            if (string.IsNullOrWhiteSpace(employeeId))
            {
                return BadRequest(new { message = "Employee ID cannot be null or empty" });
            }
            try
            {
                var result = await _managerService.InactiveEmployee(employeeId);
                if (result)
                {
                    return Ok(new { message = "Employee inactivated successfully" });
                }
                return NotFound(new { message = "Employee not found" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while inactivating the employee", error = ex.Message });
            }
        }

        [HttpGet("get-employee-by-id")]
        public async Task<IActionResult> GetEmployeeById([FromQuery] string employeeId)
        {
            if (string.IsNullOrWhiteSpace(employeeId))
            {
                return BadRequest(new { message = "EmployeeId cannot be empty or null" });
            }
            try
            {
                var employeeInfo = await _managerService.GetEmployeeById(employeeId);
                if (employeeInfo == null)
                {
                    return NotFound(new { message = "Employee not found" });
                }
                return Ok(employeeInfo);
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching the employee", error = ex.Message });
            }
        }

        [HttpPost("promote-employee")]
        public async Task<IActionResult> PromoteEmployee([FromBody] EmployeePromotionDto promotionDto)
        {
            if (promotionDto == null)
            {
                return BadRequest(new { message = "Department and position cannot be empty" });
            }
            try
            {
                var result = await _managerService.PromoteEmployee(promotionDto);
                if (result)
                {
                    return Ok(new { message = "Employee promoted successfully" });
                }
                return NotFound(new { message = "Employee not found" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while promoting the employee", error = ex.Message });
            }
        }

        [HttpPost("create-meeting")]
        public async Task<IActionResult> CreateMeeting([FromBody] MeetingDto meetingDto)
        {
            try
            {
                if (meetingDto == null)
                {
                    return BadRequest(new { message = "Meeting details cannot be null" });
                }
                var result = await _businessService.CreateMeeting(meetingDto);
                if (result)
                {
                    return Ok(new { message = "Meeting created successfully" });
                }
                return BadRequest(new { message = "Failed to create meeting" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while creating the meeting", error = ex.Message });
            }
        }

        [HttpGet("get-activities-by-date")]
        public async Task<IActionResult> GetActivitiesByDate([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
            {
                return BadRequest(new { message = "Date cannot be null or empty" });
            }
            try
            {
                var activities = await _businessService.GetActivitiesByDate(date);
                if (activities == null || !activities.Any())
                {
                    return Ok(new List<ActivityViewDto>());
                }
                return Ok(activities);
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching activities", error = ex.Message });
            }
        }

        [HttpPost("mark-activity-as-reviewed")]
        public async Task<IActionResult> MarkActivityAsReviewed([FromQuery] string activityId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(activityId))
                {
                    return BadRequest(new { message = "Activity ID cannot be null or empty" });
                }
                var result = await _businessService.MarkActivityAsReviewed(activityId);
                if (result)
                {
                    return Ok(new { message = "Activity marked as reviewed successfully" });
                }
                return NotFound(new { message = "Activity not found" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while marking the activity as reviewed", error = ex.Message });
            }
        }

        [HttpPost("mark-all-activities-as-reviewed")]
        public async Task<IActionResult> MarkAllActivitiesAsReviewed([FromBody] List<string> activityIds)
        {
            try
            {
                if (activityIds == null || activityIds.Count == 0)
                {
                    return BadRequest(new { message = "Activity IDs cannot be null or empty" });
                }
                var result = await _businessService.MarkAllActivitiesAsReviewed(activityIds);
                if (result)
                {
                    return Ok(new { message = "All activities marked as reviewed" });
                }
                return NotFound(new { message = "No activities found" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while marking all activities as reviewed", error = ex.Message });
            }
        }
    }
}
