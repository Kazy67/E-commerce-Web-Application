using Application.Dtos.OrderDtos;
using Domain.Entities.Orders;

namespace Application.IServices
{
    public interface IOrderService
    {
        Task<string?> AddBasketItem(BasketItemDto basketItemDto, Guid customerId);

        Task<List<BasketItemDto>> GetAllBasketItems(string customerId);

        Task<BasketItem> FindBasketItem(string basketItemId);
        Task<bool> DecreaseBasketItemQuantity(string basketItemId);
        Task<bool> IncreaseBasketItemQuantity(string basketItemId);
        Task<bool> RemoveBasketItem(string basketItemId);
        Task<bool> RemoveSelectedBasketItems(List<string> basketItemIds);

        Task<string> CreateAnOrder(OrderDto orderDto);

        Task<bool> CreateOrderItems(List<COrderItemDto> itemsDtos, string orderId);

        Task<bool> ProcessPayment(PaymentDto paymentDto);

        string GenerateTransactionId();
        string GeneratePaymentToken();

        Task<List<SavedCardDto>> GetSavedCards(string customerId);

        Task<OrderConfirmationDto> ConfirmThePayment(string orderId, string confirmDigits);

        string SendBasketQuantity(string customerId);

        Task<List<OrderViewDto>> GetMyOrders(string customerId);

        Task<List<ProductReviewDto>> GetProductReviews(string productId);

        Task<List<OrderManageDto>> GetAllOrders();

        Task<bool> UpdateOrderStatus(string orderId, string status);

        Task<bool> CancelOrder(string orderId, string transactionId);

        Task<OrderInvoiceDto> GetOrderInvoiceDto(string orderId);

        Task<bool> MarkAsNotPaid(string orderId);

        Task<bool> ToggleSelectedBasketItem(string basketItemId);

    }
}
