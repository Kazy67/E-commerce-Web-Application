using Application.Dtos.Business;
using Application.Dtos.EmployeeDtos;
using Application.Dtos.OrderDtos;
using Application.Dtos.ProductDtos;
using Application.Dtos.ReportDto;
using Application.IServices;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Data.Common;
using System.Security.Claims;

namespace Arca_Siparis_API.Controllers
{
    [Route("[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [Authorize(Roles = "Employee, Manager")]
    public class EmployeeController : ControllerBase
    {
        private readonly IEmployeeService _employeeService;
        private readonly IOrderService _orderService;
        private readonly IReportsService _reportsService;
        private readonly IBusinessService _businessService;
        public EmployeeController(IEmployeeService employeeService, IOrderService orderService, IReportsService reportsService, IBusinessService businessService)
        {
            _employeeService = employeeService;
            _orderService = orderService;
            _reportsService = reportsService;
            _businessService = businessService;
        }
        [HttpPost("create-category")]
        public async Task<IActionResult> CreateNewCategory([FromForm] CategoryDto categoryDto)
        {
            var result = await _employeeService.CreateNewCategory(categoryDto);
            if (result)
            {
                return Ok(new { message = "Category created successfully" });
            }
            return BadRequest(new { message = "Failed to create this category" });
        }
        [HttpPost("create-product")]
        public async Task<IActionResult> CreateNewProduct(ProductDto productDto)
        {
            var (result, productId) = await _employeeService.CreateNewProduct(productDto);
            if (result)
            {
                return Ok(new { message = "Product created successfully", Id = productId });
            }
            return BadRequest(new { message = "Failed to create a product", Id = productId });
        }

        [HttpPost("upload-image")]
        public async Task<IActionResult> AddNewImage([FromForm] List<ImageDto> imageDtos)
        {
            Console.WriteLine($"Received {imageDtos?.Count ?? 0} image DTOs");

            if (imageDtos != null)
            {
                foreach (var dto in imageDtos)
                {
                    Console.WriteLine($"AltText: {dto.AltText}, ProductId: {dto.ProductId}, File: {dto.File?.FileName}");
                }
            }
            if (imageDtos == null || imageDtos.Count == 0)
            {
                return BadRequest(new { message = "No image data received" });
            }
            var result = await _employeeService.AddNewImage(imageDtos);
            if (result)
            {
                return Ok(new { message = "Image uploaded successfully" });
            }
            return BadRequest(new { message = "Failed to upload image" });
        }

        [HttpPost("add-product-variant")]
        public async Task<IActionResult> AddNewProductVariant([FromForm] VariantDto variantDto)
        {
            var result = await _employeeService.AddNewVariant(variantDto);
            if (result)
            {
                return Ok(new { message = "Variant added successfully" });
            }
            return BadRequest(new { message = "Failed to add the variant" });
        }
        [HttpGet("get-all-categories")]
        public async Task<IActionResult> GetAllCategories()
        {
            var allCategories = await _employeeService.GetAllCategories();
            if (allCategories.Count > 0)
            {
                return Ok(allCategories);
            }
            return BadRequest(new { message = "There is no category right now" });
        }

        [HttpGet("get-product-by-id")]
        public async Task<IActionResult> GetProductById(string id)
        {
            var productDto = await _employeeService.GetProductById(id);
            if (productDto == null)
            {
                return BadRequest(new { message = "There is no product in database" });
            }
            return Ok(productDto);
        }

        [HttpGet("get-employee-info")]
        public async Task<IActionResult> GetEmployeeInfo()
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized(new { message = "Invalid Token" });
            var userInfoDto = await _employeeService.GetEmployeeById(userId);
            if (userInfoDto == null)
                return NotFound();
            return Ok(userInfoDto);
        }

        [HttpPost("update-employee-profile")]
        public async Task<IActionResult> UpdateEmployeeProfile([FromForm] EmployeeProfileDto employeeProfileDto)
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized(new { message = "Invalid Token" });
            var result = await _employeeService.UpdateEmployeeProfile(employeeProfileDto, userId);
            if (result)
            {
                return Ok(new { message = "Employee profile updated successfully" });
            }
            return BadRequest(new { message = "Failed to update employee profile" });
        }

        [HttpGet("get-all-orders")]
        public async Task<IActionResult> GetAllOrders()
        {
            try
            {
                var orders = await _orderService.GetAllOrders();
                if (orders == null)
                {
                    return Ok(new List<OrderManageDto>());
                }
                return Ok(orders);
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching orders", error = ex.Message });
            }
        }

        [HttpPost("update-order-status")]
        public async Task<IActionResult> UpdateOrderStatus([FromQuery] string orderId, string status)
        {
            try
            {
                if (string.IsNullOrEmpty(orderId) || string.IsNullOrEmpty(status))
                {
                    return BadRequest(new { message = "Order ID and status are required" });
                }
                var result = await _orderService.UpdateOrderStatus(orderId, status);
                if (result)
                {
                    return Ok(new { message = "Order status updated successfully" });
                }
                return NotFound(new { message = "Order not found or status update failed" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while updating order status", error = ex.Message });
            }
        }

        [HttpPost("cancel-order")]
        public async Task<IActionResult> CancelOrder([FromQuery] string orderId, string transactionId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(orderId) || string.IsNullOrWhiteSpace(transactionId))
                {
                    return BadRequest(new { message = "Order ID and transaction ID are required" });
                }
                var result = await _orderService.CancelOrder(orderId, transactionId);
                if (result)
                {
                    return Ok(new { message = "Order canceled successfully" });
                }
                return NotFound(new { message = "Order or payment are not found" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while canceling the order", error = ex.Message });
            }
        }

        [HttpGet("get-monthly-revenue")]
        public async Task<IActionResult> GetMonthlyRevenue()
        {
            try
            {
                var revenueDtos = await _reportsService.GetMonthlyRevenue();
                if (revenueDtos != null && revenueDtos.Count > 0)
                {
                    return Ok(revenueDtos);
                }
                return Ok(new List<RevenueDto>());
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching monthly revenue", error = ex.Message });
            }
        }

        [HttpGet("get-order-status-distribution")]
        public async Task<IActionResult> GetOrderStatusDistribution()
        {
            try
            {
                var orderStatusDtos = await _reportsService.GetOrderStatusDistribution();
                if (orderStatusDtos != null)
                {
                    return Ok(orderStatusDtos);
                }
                return Ok(new List<OrderStatusDto>());
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching order status distribution", error = ex.Message });
            }
        }

        [HttpGet("get-category-performance")]
        public async Task<IActionResult> GetCategoryPerformance()
        {
            try
            {
                var categoryPerformanceDtos = await _reportsService.GetCategoryPerformance();
                if (categoryPerformanceDtos != null)
                {
                    return Ok(categoryPerformanceDtos);
                }
                return Ok(new List<CategoryPerformanceDto>());
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching category performance", error = ex.Message });
            }
        }

        [HttpGet("get-top-products")]
        public async Task<IActionResult> GetTopProducts()
        {
            try
            {
                var topProducts = await _reportsService.GetTopProducts();
                if (topProducts != null)
                {
                    return Ok(topProducts);
                }
                return Ok(new List<TopProductDto>());
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching top products", error = ex.Message });
            }
        }

        [HttpGet("get-orders-change")]
        public async Task<IActionResult> GetOrdersChanging()
        {
            try
            {
                var result = await _reportsService.SendOrdersChanging();
                return Ok(new { message = "Orders changing sent successfully", result });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while sending orders changing", error = ex.Message });
            }
        }

        [HttpGet("get-avg-order-value")]
        public async Task<IActionResult> GetAvgOrderValue()
        {
            try
            {
                var result = await _reportsService.SendAvgOrderValue();
                return Ok(new { message = "Average order value sent successfully", result });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching average order value", error = ex.Message });
            }
        }

        [HttpGet("get-total-products")]
        public async Task<IActionResult> GetTotalProducts()
        {
            try
            {
                var result = await _reportsService.SendTotalProducts();
                return Ok(new { message = "Total products sent successfully", result });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching total products", error = ex.Message });
            }
        }

        [HttpGet("get-customers-count")]
        public async Task<IActionResult> GetCustomersCount()
        {
            try
            {
                var result = await _reportsService.SendCustomersCount();
                return Ok(new { message = "Customers count sent successfully", result });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching customers count", error = ex.Message });
            }
        }

        [HttpGet("get-upcoming-meetings")]
        public async Task<IActionResult> GetUpComingMeetings()
        {
            try
            {
                var meetingDtos = await _businessService.GetUpComingMeetings();
                return Ok(meetingDtos);
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching upcoming meetings", error = ex.Message });
            }
        }

        [HttpGet("get-user-notifications")]
        public async Task<IActionResult> GetUserNotifications()
        {
            try
            {
                var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
                var userNotifications = await _businessService.GetUserNotificationDtos(userId);
                return Ok(userNotifications);
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching user notifications", error = ex.Message });
            }
        }

        [HttpPost("mark-notifications-as-read")]
        public async Task<IActionResult> MarkNotificationsAsRead([FromBody] List<string> notificationIds)
        {
            try
            {
                if (notificationIds == null || notificationIds.Count == 0)
                {
                    return BadRequest(new { message = "Notification IDs cannot be null or empty" });
                }
                var result = await _businessService.MarkNotificationsAsRead(notificationIds);
                if (result)
                {
                    return Ok(new { message = "Notifications marked as read successfully" });
                }
                return NotFound(new { message = "No notifications found with the provided IDs" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while marking notifications as read", error = ex.Message });
            }
        }

        [HttpPost("create-daily-activity")]
        public async Task<IActionResult> CreateDailyActivity([FromBody] DailyActivityDto activityDto)
        {
            try
            {
                var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized(new { message = "Invalid Token" });
                }
                var result = await _businessService.CreateDailyActivity(activityDto, userId);
                if (result)
                {
                    return Ok(new { message = "Daily activity created successfully" });
                }
                return BadRequest(new { message = "Failed to create daily activity" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while creating daily activity", error = ex.Message });
            }
        }

        [HttpGet("get-daily-activities")]
        public async Task<IActionResult> GetDailyActivities()
        {
            try
            {
                var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized(new { message = "Invalid Token" });
                }
                var dailyActivities = await _businessService.GetDailyActivityDtos(userId);
                return Ok(dailyActivities);
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while fetching daily activities", error = ex.Message });
            }
        }

        [HttpPost("update-daily-activity")]
        public async Task<IActionResult> UpdateDailyActivity([FromBody] UpdateActivityDto activityDto)
        {
            try
            {
                if (activityDto == null || string.IsNullOrEmpty(activityDto.ActivityId))
                {
                    return BadRequest(new { message = "Activity ID cannot be null or empty" });
                }
                var result = await _businessService.UpdateDailyActivity(activityDto);
                if (result)
                {
                    return Ok(new { message = "Daily activity updated successfully" });
                }
                return NotFound(new { message = "Daily activity not found or update failed" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while updating daily activity", error = ex.Message });
            }
        }

        [HttpDelete("delete-daily-activity")]
        public async Task<IActionResult> DeleteDailyActivity([FromQuery] string activityId)
        {
            try
            {
                if (string.IsNullOrEmpty(activityId))
                {
                    return BadRequest(new { message = "Activity ID cannot be null or empty" });
                }
                var result = await _businessService.DeleteDailyActivity(activityId);
                if (result)
                {
                    return Ok(new { message = "Daily activity deleted successfully" });
                }
                return NotFound(new { message = "Daily activity not found or deletion failed" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "An error occurred while deleting daily activity", error = ex.Message });
            }
        }
    }
}
