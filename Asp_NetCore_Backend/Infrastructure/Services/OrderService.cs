using Application.Dtos.OrderDtos;
using Application.IServices;
using Domain.Entities.Orders;
using Domain.Enums;
using Infrastructure.Data;
using Mapster;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Security.Cryptography;

namespace Infrastructure.Services
{
    public class OrderService : IOrderService
    {
        private readonly AppDbContext _context;
        private readonly ILogger<OrderService> _logger;
        public OrderService(AppDbContext context, ILogger<OrderService> logger)
        {
            _context = context;
            _logger = logger;
        }
        public async Task<string?> AddBasketItem(BasketItemDto basketItemDto, Guid customerId)
        {
            var basketItem = basketItemDto.Adapt<BasketItem>();
            basketItem.CustomerId = customerId;
            basketItem.Selected = true;
            _context.BasketItems.Add(basketItem);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
                return basketItem.BasketItemId.ToString();
            return null;
        }

        public async Task<bool> CancelOrder(string orderId, string transactionId)
        {
            var order = await _context.Orders.Where(o => o.OrderId.ToString() == orderId).FirstOrDefaultAsync();
            if (order == null)
                return false;
            var payment = await _context.Payments.Where(p => p.TransactionId == transactionId).FirstOrDefaultAsync();
            if (payment == null)
                return false;
            order.Status = OrderStatus.Cancelled;
            payment.Status = PaymentStatus.Refunded;
            _context.Orders.Update(order);
            _context.Payments.Update(payment);
            var result = await _context.SaveChangesAsync();
            if (result > 1)
                return true;
            return false;
        }

        public async Task<OrderConfirmationDto> ConfirmThePayment(string orderId, string confirmDigits)
        {
            var year = DateTime.Now.Year.ToString().Substring(2);
            var reverseYear = new string(year.Reverse().ToArray());
            var day = DateTime.Now.Day.ToString("00");
            var reversedDay = new string(day.Reverse().ToArray());
            var month = DateTime.Now.Month.ToString("00");
            var reversedMonth = new string(month.Reverse().ToArray());
            var secret = $"{reverseYear}{reversedDay}{reversedMonth}";

            if (confirmDigits != secret)
            {
                return null;
            }

            try
            {
                var payment = await _context.Payments.FirstOrDefaultAsync(p => p.OrderId.ToString() == orderId);
                if (payment == null)
                {
                    return null;
                }
                var transactionId = payment.TransactionId;
                var estimatedDeliveryDate = DateTime.Now.AddDays(3).ToString("yyyy-MM-dd");
                var orderItems = await _context.OrderItems
                    .Where(oi => oi.OrderId.ToString() == orderId)
                    .ToListAsync();
                var orderItemsDtos = orderItems.Adapt<List<COrderItemDto>>();
                var orderConfirmation = new OrderConfirmationDto
                {
                    OrderId = orderId,
                    TransactionId = transactionId,
                    EstimatedDelivery = estimatedDeliveryDate,
                    OrderItems = orderItemsDtos
                };
                payment.Status = PaymentStatus.Success;

                foreach (var item in orderItems)
                {
                    var variant = await _context.ProductVariants.FirstOrDefaultAsync(v => v.VariantId == item.VariantId);
                    if (variant != null)
                    {
                        variant.StockQuantity -= item.Quantity;
                        variant.SoldQuantity += item.Quantity;
                        _context.ProductVariants.Update(variant);
                    }
                    var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId == item.ProductId);
                    if (product != null)
                    {
                        product.StockQuantity -= item.Quantity;
                        product.SoldQuantity += item.Quantity;
                        _context.Products.Update(product);
                    }
                }
                var updateResult = await _context.SaveChangesAsync();
                return orderConfirmation;
            }
            catch (Exception ex)
            {
                return null;
            }
        }

        public async Task<string> CreateAnOrder(OrderDto orderDto)
        {
            var newOrder = orderDto.Adapt<Order>();
            _context.Orders.Add(newOrder);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
                return newOrder.OrderId.ToString();
            return null;
        }

        public async Task<bool> CreateOrderItems(List<COrderItemDto> itemsDtos, string orderId)
        {
            var orderItems = itemsDtos.Adapt<List<OrderItem>>();
            foreach (var item in orderItems)
            {
                item.OrderId = Guid.Parse(orderId);
                _context.OrderItems.Add(item);
            }
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> DecreaseBasketItemQuantity(string basketItemId)
        {
            var basketItem = await FindBasketItem(basketItemId);
            if (basketItem == null || basketItem.Quantity <= 1)
                return false;
            basketItem.Quantity--;
            _context.BasketItems.Update(basketItem);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
                return true;
            return false;

        }

        public async Task<BasketItem> FindBasketItem(string basketItemId)
        {
            var basketItem = await _context.BasketItems.FirstOrDefaultAsync(b => b.BasketItemId.ToString() == basketItemId);
            if (basketItem != null)
            {
                return basketItem;
            }
            return null;
        }

        public string GeneratePaymentToken()
        {
            var bytes = new byte[24];
            RandomNumberGenerator.Fill(bytes);
            return Convert.ToBase64String(bytes)
                .Replace("+", "-")
                .Replace("/", "-")
                .TrimEnd('=');
        }

        public string GenerateTransactionId()
        {
            return $"TXN-{Guid.NewGuid():N}";
        }

        public Task<List<BasketItemDto>> GetAllBasketItems(string customerId)
        {
            var basketItems = _context.BasketItems
                .Where(b => b.CustomerId.ToString() == customerId)
                .ToList();
            if (basketItems.Count > 0)
            {
                var basketItemDtos = basketItems.Adapt<List<BasketItemDto>>();
                return Task.FromResult(basketItemDtos);
            }
            return Task.FromResult(new List<BasketItemDto>());
        }

        public async Task<List<OrderManageDto>> GetAllOrders()
        {
            var orders = await _context.Orders.ToListAsync();
            if (orders == null || orders.Count == 0)
            {
                return null;
            }
            var orderManageDtos = orders.Adapt<List<OrderManageDto>>();
            var customerIds = orders.Select(o => o.CustomerId).Distinct().ToList();
            var customers = await _context.Customers.Where(c => customerIds.Contains(c.CustomerId)).ToListAsync();
            var users = await _context.Users.Where(u => customers.Select(c => c.UserId).Contains(u.UserId)).ToListAsync();
            foreach (var order in orderManageDtos)
            {
                order.CustomerName = users.Where(u => u.UserId == customers.FirstOrDefault(c => c.CustomerId.ToString() == order.CustomerId)?.UserId).Select(u => u.UserName).FirstOrDefault();
                order.CustomerEmail = users.Where(u => u.UserId == customers.FirstOrDefault(c => c.CustomerId.ToString() == order.CustomerId)?.UserId).Select(u => u.Email).FirstOrDefault();
                order.CustomerPhone = customers.Where(c => c.CustomerId.ToString() == order.CustomerId).Select(c => c.PhoneNumber).FirstOrDefault();
                order.ProfileImagePath = users.Where(u => u.UserId == customers.FirstOrDefault(c => c.CustomerId.ToString() == order.CustomerId)?.UserId).Select(u => u.ProfileImagePath).FirstOrDefault();
            }
            var orderItems = await _context.OrderItems.ToListAsync();
            var orderItemDtos = orderItems.Adapt<List<OrderItemsDto>>();
            foreach (var item in orderItemDtos)
            {
                item.ImagePath = _context.ProductImages.Where(pi => pi.ProductId.ToString() == item.ProductId).Select(pi => pi.ImagePath).FirstOrDefault();
            }
            var payments = await _context.Payments.ToListAsync();
            foreach (var order in orderManageDtos)
            {
                order.TransactionId = payments.Where(p => p.OrderId.ToString() == order.OrderId).Select(p => p.TransactionId).FirstOrDefault();
            }
            foreach (var order in orderManageDtos)
            {
                order.OrderItems = orderItemDtos.Where(oi => oi.OrderId == order.OrderId.ToString()).ToList();
            }
            return orderManageDtos;
        }

        public async Task<List<OrderViewDto>> GetMyOrders(string customerId)
        {
            var orderViews = new List<OrderViewDto>();
            var orderItemsDtos = new List<OrderItemsDto>();
            var orders = _context.Orders.Where(o => o.CustomerId.ToString() == customerId && o.Status != OrderStatus.NotPaid).ToList();
            if (orders.Count == 0)
            {
                return null;
            }
            foreach (Order order in orders)
            {
                var orderItems = _context.OrderItems.Where(oi => oi.OrderId == order.OrderId).ToList();
                orderItemsDtos = orderItems.Adapt<List<OrderItemsDto>>();
                int i = 0;
                foreach (var item in orderItems)
                {
                    var imagePath = _context.ProductImages.Where(pi => pi.ProductId == item.ProductId).Select(pi => pi.ImagePath).FirstOrDefault();
                    orderItemsDtos[i].ImagePath = imagePath;
                    i++;
                }
                var orderViewDto = order.Adapt<OrderViewDto>();
                orderViewDto.OrderItems = orderItemsDtos;
                orderViews.Add(orderViewDto);
            }
            return orderViews;
        }

        public async Task<OrderInvoiceDto> GetOrderInvoiceDto(string orderId)
        {
            var order = await _context.Orders.Where(o => o.OrderId.ToString() == orderId).FirstOrDefaultAsync();
            if (order == null)
            {
                return null;
            }
            var payment = await _context.Payments.Where(p => p.OrderId.ToString() == orderId).FirstOrDefaultAsync();
            if (payment == null)
            {
                return null;
            }
            var customer = await _context.Customers.Where(c => c.CustomerId == order.CustomerId).FirstOrDefaultAsync();
            if (customer == null)
            {
                return null;
            }
            var user = _context.Users.Where(u => u.UserId == customer.UserId).FirstOrDefault();
            var orderItems = await _context.OrderItems.Where(oi => oi.OrderId.ToString() == orderId).ToListAsync();
            var itemDtos = orderItems.Adapt<List<COrderItemDto>>();
            var invoiceDto = new OrderInvoiceDto
            {
                OrderId = order.OrderId.ToString(),
                OrderDate = order.OrderDate.ToString("yyyy-MM-dd"),
                EstimatedDeliveryDate = order.OrderDate.AddDays(3).ToString("yyyy-MM-dd"),
                TransactionId = payment.TransactionId,
                UserName = user.UserName,
                Address = order.ShippingAddress,
                TotalAmount = order.TotalAmount.ToString(),
                OrderItems = itemDtos
            };
            return invoiceDto;
        }

        public async Task<List<ProductReviewDto>> GetProductReviews(string productId)
        {
            var reviews = _context.ProductReviews.Where(r => r.ProductId.ToString() == productId).ToList();
            if (reviews.Count == 0)
            {
                return null;
            }
            var reviewDtos = reviews.Adapt<List<ProductReviewDto>>();
            foreach (var review in reviewDtos)
            {
                var customer = _context.Customers.FirstOrDefault(c => c.CustomerId.ToString() == review.CustomerId);
                if (customer != null)
                {
                    review.UserName = _context.Users.Where(u => u.UserId == customer.UserId).Select(u => u.UserName).FirstOrDefault();
                }
            }
            return reviewDtos;
        }

        public async Task<List<SavedCardDto>> GetSavedCards(string customerId)
        {
            var customerCards = await _context.CustomerCards
                .Where(c => c.CustomerId.ToString() == customerId)
                .ToListAsync();
            var savedCards = customerCards.Adapt<List<SavedCardDto>>();
            if (savedCards.Count > 0)
            {
                return savedCards;
            }
            return null;
        }

        public async Task<bool> IncreaseBasketItemQuantity(string basketItemId)
        {
            var basketItem = await FindBasketItem(basketItemId);
            if (basketItem == null)
                return false;

            var realQuantity = 0;

            if (basketItem.VariantId != null)
            {
                var variant = await _context.ProductVariants
                    .FirstOrDefaultAsync(v => v.VariantId == basketItem.VariantId);

                if (variant != null && variant.StockQuantity.HasValue)
                {
                    realQuantity = variant.StockQuantity.Value;
                }
                else
                {
                    return false;
                }
            }
            else
            {
                var product = await _context.Products
                    .FirstOrDefaultAsync(p => p.ProductId == basketItem.ProductId);

                if (product != null)
                {
                    realQuantity = product.StockQuantity;
                }
                else
                {
                    return false;
                }
            }

            if (basketItem.Quantity < realQuantity)
            {
                basketItem.Quantity++;
                _context.BasketItems.Update(basketItem);
                var result = await _context.SaveChangesAsync();
                return result > 0;
            }

            return false;
        }

        public async Task<bool> MarkAsNotPaid(string orderId)
        {
            var order = await _context.Orders.FirstOrDefaultAsync(o => o.OrderId.ToString() == orderId);
            if (order == null)
            {
                return false;
            }
            order.Status = OrderStatus.NotPaid;
            _context.Orders.Update(order);
            var result = await _context.SaveChangesAsync();
            return result > 0;
        }

        public async Task<bool> ProcessPayment(PaymentDto paymentDto)
        {
            var payment = new Payment();
            payment.OrderId = Guid.Parse(paymentDto.OrderId);
            payment.Amount = decimal.Parse(paymentDto.Amount);
            payment.Status = PaymentStatus.Pending;
            payment.TransactionId = GenerateTransactionId();
            if (paymentDto.saveCard)
            {
                var card = new CustomerCard
                {
                    CustomerId = Guid.Parse(paymentDto.CustomerId),
                    CardHolderName = paymentDto.CardHolderName,
                    MaskedCardNumber = paymentDto.MaskedCardNumber,
                    CardType = paymentDto.CardType,
                    ExpiryMonth = paymentDto.ExpiryMonth,
                    ExpiryYear = paymentDto.ExpiryYear,
                    PaymentToken = GeneratePaymentToken(),
                    IsDefault = "false"
                };
                _context.CustomerCards.Add(card);
                var resultCard = await _context.SaveChangesAsync();
                if (resultCard <= 0)
                {
                    return false;
                }
                var cardId = card.CardId;
                payment.CardId = cardId;
            }
            else if (!string.IsNullOrEmpty(paymentDto.CardId))
            {
                payment.CardId = Guid.Parse(paymentDto.CardId);
            }
            else
            {
                payment.CardId = null; // No card saved or provided
            }
            _context.Payments.Add(payment);
            var resultPayment = await _context.SaveChangesAsync();
            if (resultPayment > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> RemoveBasketItem(string basketItemId)
        {
            var basketItem = await FindBasketItem(basketItemId);
            if (basketItem == null)
                return false;
            _context.BasketItems.Remove(basketItem);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
                return true;
            return false;
        }

        public async Task<bool> RemoveSelectedBasketItems(List<string> basketItemIds)
        {
            List<BasketItem> basketItems = new List<BasketItem>();
            foreach (var id in basketItemIds)
            {
                var item = await FindBasketItem(id);
                if (item != null)
                {
                    basketItems.Add(item);
                }
            }
            foreach (var item in basketItems)
            {
                _context.BasketItems.Remove(item);
            }
            var result = await _context.SaveChangesAsync();
            if (result > 0)
                return true;
            return false;
        }

        public string SendBasketQuantity(string customerId)
        {
            var basketItemsQuantity = _context.BasketItems
                .Where(b => b.CustomerId.ToString() == customerId)
                .Count().ToString();
            return basketItemsQuantity;
        }

        public async Task<bool> ToggleSelectedBasketItem(string basketItemId)
        {
            var basketItem = await _context.BasketItems.Where(bi => bi.BasketItemId.ToString() == basketItemId).FirstOrDefaultAsync();
            if (basketItem == null)
            {
                return false;
            }
            basketItem.Selected = !basketItem.Selected;
            _context.BasketItems.Update(basketItem);
            var result = await _context.SaveChangesAsync();
            return result > 0;
        }

        public async Task<bool> UpdateOrderStatus(string orderId, string status)
        {
            var order = await _context.Orders.FirstOrDefaultAsync(o => o.OrderId.ToString() == orderId);
            if (order == null)
            {
                return false;
            }

            if (Enum.TryParse<OrderStatus>(status, out var parsedStatus))
            {
                order.Status = parsedStatus;
                _context.Orders.Update(order);
                var result = await _context.SaveChangesAsync();
                return result > 0;
            }

            return false;
        }
    }
}
