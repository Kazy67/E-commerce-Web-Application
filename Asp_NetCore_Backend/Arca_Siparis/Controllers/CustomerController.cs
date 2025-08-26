using Application.Dtos.CustomerDtos;
using Application.Dtos.OrderDtos;
using Application.Dtos.ProductDtos;
using Application.IServices;
using Infrastructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Data.Common;
using System.Security.Claims;

namespace Arca_Siparis_API.Controllers
{
    [Route("[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [Authorize(Roles = "Customer")]
    public class CustomerController : ControllerBase
    {
        private readonly ICustomerService _customerService;
        private readonly IEmployeeService _employeeService;
        private readonly AppDbContext _context;
        private readonly IOrderService _orderService;
        private readonly ILogger<CustomerController> _logger;
        public CustomerController(ICustomerService customerService, AppDbContext context, IEmployeeService employeeService, IOrderService orderService, ILogger<CustomerController> logger)
        {
            _customerService = customerService;
            _context = context;
            _employeeService = employeeService;
            _orderService = orderService;
            _logger = logger;
        }
        [HttpPost("add-new-review")]
        public async Task<IActionResult> AddProductReview(ReviewDto reviewDto)
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized("Invalid Token");
            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId.ToString() == userId);
            reviewDto.CustomerId = Guid.Parse(customer.CustomerId.ToString());
            var result = await _customerService.AddNewReview(reviewDto);
            if (result)
                return Ok(new { message = "Review added successfully" });
            return BadRequest(new { message = "Failed to add the review" });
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

        [HttpGet("get-filtered-products")]
        public async Task<IActionResult> GetFilteredProducts(string? categoryId, string? searchText)
        {
            try
            {
                var filteredProducts = await _customerService.GetFilteredProducts(categoryId, searchText);
                if (filteredProducts == null || filteredProducts.Count == 0)
                {
                    return Ok(new { message = "Sorry, there are no products matching you search." });
                }
                return Ok(filteredProducts);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpPost("get-related-variants")]
        public async Task<IActionResult> GetRelatedVariants([FromBody] List<string> productIds)
        {
            try
            {
                var relatedVariants = await _customerService.GetRelatedVariants(productIds);
                if (relatedVariants == null)
                {
                    return Ok(new { message = "No related variants found." });
                }
                return Ok(relatedVariants);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to load related variants", error = ex.Message });
            }
        }

        [HttpGet("get-product-details")]
        public async Task<IActionResult> GetProductDetails(string id)
        {
            try
            {
                var productDetails = await _customerService.GetProductDetails(id);
                if (productDetails == null)
                {
                    return NotFound(new { message = "Product not found." });
                }
                return Ok(productDetails);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpGet("get-current-user")]
        public async Task<IActionResult> GetCurrentUser()
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            var customerInfo = await _customerService.GetCustomerInfo(userId);
            if (customerInfo == null)
            {
                return NotFound(new { message = "Customer not found." });
            }
            return Ok(customerInfo);
        }

        [HttpPost("update-customer-address")]
        public async Task<IActionResult> UpdateCustomerAddress(UpdatedAddressDto updatedAddress)
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
                return Unauthorized("Invalid Token");
            var result = await _customerService.UpdateCustomerAddress(updatedAddress, userId);
            if (result)
            {
                return Ok(new { message = "Address updated successfully" });
            }
            return BadRequest(new { message = "Failed to update the address" });
        }

        [HttpPost("update-customer-profile")]
        public async Task<IActionResult> UpdateCustomerProfile([FromForm] CustomerProfileDto profileDto)
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            var result = await _customerService.UpdateCustomerProfile(profileDto, userId);
            if (result)
            {
                return Ok(new { message = "Profile updated successfully" });
            }
            return BadRequest(new { message = "Failed to update the profile" });
        }


        [HttpPost("add-basket-item")]
        public async Task<IActionResult> AddBasketItems([FromBody] BasketItemDto basketItemDto)
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;

            _logger.LogInformation("User ID: {UserId}, Type: {UserIdType}", userId, userId?.GetType());

            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId.ToString() == userId);
            if (customer == null)
            {
                return Unauthorized(new { message = "No Authorization" });
            }
            var result = await _orderService.AddBasketItem(basketItemDto, customer.CustomerId);
            if (result != null)
            {
                return Ok(new { basketItemId = result });
            }
            return BadRequest(new { message = "Failed to add item to basket" });
        }

        [HttpGet("get-all-basket-items")]
        public Task<IActionResult> GetAllBasketItems()
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            var customer = _context.Customers.FirstOrDefault(c => c.UserId.ToString() == userId);
            if (customer == null)
            {
                return Task.FromResult<IActionResult>(Unauthorized(new { message = "No Authorization" }));
            }

            var basketItems = _orderService.GetAllBasketItems(customer.CustomerId.ToString());
            if (basketItems.Result.Count > 0)
            {
                return Task.FromResult<IActionResult>(Ok(basketItems.Result));
            }
            return Task.FromResult<IActionResult>(Ok(new { message = "No items found in the basket" }));
        }

        [HttpPost("decrease-basket-quantity")]
        public async Task<IActionResult> DecreaseBasketQuantity([FromQuery] string basketItemId)
        {
            try
            {
                var result = await _orderService.DecreaseBasketItemQuantity(basketItemId);
                if (result)
                {
                    return Ok(new { message = "Basket item quantity decreased successfully" });
                }
                return Conflict(new { message = "You cannot decrease anymore. Only delete" });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }

        }

        [HttpPost("increase-basket-quantity")]
        public async Task<IActionResult> IncreaseBasketQuantity([FromQuery] string basketItemId)
        {
            try
            {
                var result = await _orderService.IncreaseBasketItemQuantity(basketItemId);
                if (result)
                {
                    return Ok(new { message = "Basket item quantity increased successfully" });
                }
                return Conflict(new { message = "There is no more items in stock, sorry." });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("remove-basket-item")]
        public async Task<IActionResult> RemoveBasketItem([FromQuery] string basketItemId)
        {
            try
            {
                var result = await _orderService.RemoveBasketItem(basketItemId);
                if (result)
                {
                    return Ok(new { message = "Basket item removed successfully" });
                }
                return BadRequest(new { message = "Failed to remove basket item" });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("remove-selected-basket-items")]
        public async Task<IActionResult> RemoveSelectedBasketItems([FromBody] List<string> basketItemIds)
        {
            try
            {
                var result = await _orderService.RemoveSelectedBasketItems(basketItemIds);
                if (result)
                {
                    return Ok(new { message = "Selected basket items removed successfully" });
                }
                return BadRequest(new { message = "Failed to remove selected basket items" });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("create-order")]
        public async Task<IActionResult> CreateNewOrder(OrderDto orderDto)
        {
            try
            {
                var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
                if (userId == null)
                    return Unauthorized(new { message = "Invalid Token" });
                var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId.ToString() == userId);
                if (customer == null)
                {
                    return Unauthorized(new { message = "Customer not found" });
                }
                orderDto.CustomerId = customer.CustomerId.ToString();
                var result = await _orderService.CreateAnOrder(orderDto);
                if (result != null)
                {
                    return Ok(new { message = "Order created successfully", orderId = result });
                }
                return BadRequest(new { message = "Failed to create order" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to create order", error = ex.Message });
            }
        }

        [HttpPost("create-order-items")]
        public async Task<IActionResult> CreateOrderItems([FromBody] List<COrderItemDto> orderItems, [FromQuery] string orderId)
        {
            try
            {
                var result = await _orderService.CreateOrderItems(orderItems, orderId);
                if (result)
                {
                    return Ok(new { message = "Order items created successfully" });
                }
                return BadRequest(new { message = "Failed to create order items" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to create order items", error = ex.Message });
            }
        }

        [HttpPost("process-payment")]
        public async Task<IActionResult> ProcessPayment([FromBody] PaymentDto paymentDto)
        {
            try
            {
                var result = await _orderService.ProcessPayment(paymentDto);
                if (result)
                {
                    return Ok(new { message = "Payment processed successfully" });
                }
                return BadRequest(new { message = "Failed to process payment" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to process payment", error = ex.Message });
            }
        }

        [HttpGet("get-saved-cards")]
        public async Task<IActionResult> GetSavedCards([FromQuery] string customerId)
        {
            try
            {
                var savedCards = await _orderService.GetSavedCards(customerId);
                if (savedCards != null && savedCards.Count > 0)
                {
                    return Ok(savedCards);
                }
                return Ok(new List<SavedCardDto>());
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to retrieve saved cards", error = ex.Message });
            }
        }

        [HttpPost("confirm-payment")]
        public async Task<IActionResult> ConfirmPayment([FromQuery] string orderId, [FromQuery] string confirmDigits)
        {
            try
            {
                var confirmation = await _orderService.ConfirmThePayment(orderId, confirmDigits);
                if (confirmation != null)
                {
                    return Ok(confirmation);
                }
                return Conflict(new { message = "Confirmation digits are wrong" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to confirm payment", error = ex.Message });
            }
        }

        [HttpPost("failed-payment")]
        public async Task<IActionResult> FailedPayment([FromQuery] string orderId)
        {
            try
            {
                var result = await _orderService.MarkAsNotPaid(orderId);
                if (result)
                {
                    return Ok(new { message = "Order marked as not paid successfully" });
                }
                return BadRequest(new { message = "Failed to mark order as not paid" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "Failed to mark as not paid", error = ex.Message });
            }
        }

        [HttpGet("basket-items-quantity")]
        public async Task<IActionResult> GetBasketItems()
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid Token" });
            }
            var customer = _context.Customers.FirstOrDefault(c => c.UserId.ToString() == userId);
            if (customer == null)
            {
                return Conflict(new { message = "Customer not found" });
            }
            var basketQuantity = _orderService.SendBasketQuantity(customer.CustomerId.ToString());
            return Ok(new { basketQuantity });
        }

        [HttpPost("toggle-basket-item-select")]
        public async Task<IActionResult> ToggleBasketItem([FromQuery] string basketItemId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(basketItemId))
                {
                    return BadRequest(new { message = "Basket item ID cannot be null or empty" });
                }
                var result = await _orderService.ToggleSelectedBasketItem(basketItemId);
                if (result)
                {
                    return Ok(new { message = "Basket item selection toggled successfully" });
                }
                return NotFound(new { message = "Basket item not found" });
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "Failed to toggle basket item selection", error = ex.Message });
            }
        }

        [HttpGet("get-my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            var userId = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid Token" });
            }
            var customerId = await _context.Customers.Where(c => c.UserId.ToString() == userId).
                Select(c => c.CustomerId).FirstOrDefaultAsync();
            _logger.LogInformation("CustomerId: {CustomerId} ", customerId);
            if (customerId == Guid.Empty)
            {
                return NotFound(new { message = "Customer not found" });
            }
            var orders = await _orderService.GetMyOrders(customerId.ToString());
            if (orders != null && orders.Count > 0)
            {
                return Ok(orders);
            }
            return Ok(new List<OrderViewDto>());
        }

        [HttpGet("get-product-reviews")]
        public async Task<IActionResult> GetProductReviews([FromQuery] string productId)
        {
            try
            {
                var reviews = await _orderService.GetProductReviews(productId);
                if (reviews != null)
                {
                    return Ok(reviews);
                }
                return Ok(new List<ProductReviewDto>());
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to retrieve product reviews", error = ex.Message });
            }
        }

        [HttpGet("get-order-invoice")]
        public async Task<IActionResult> GetOrderInvoice([FromQuery] string orderId)
        {
            try
            {
                var orderInvoice = await _orderService.GetOrderInvoiceDto(orderId);
                if (orderInvoice == null)
                {
                    return NotFound(new { message = "Order invoice not found" });
                }
                return Ok(orderInvoice);
            }
            catch (DbException ex)
            {
                return BadRequest(new { message = "Failed to retrieve order invoice", error = ex.Message });
            }
        }
    }
}
