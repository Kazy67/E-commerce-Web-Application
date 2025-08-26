using Application.Dtos.ReportDto;

namespace Application.IServices
{
    public interface IReportsService
    {
        Task<List<RevenueDto>> GetMonthlyRevenue();
        Task<List<OrderStatusDto>> GetOrderStatusDistribution();
        Task<List<CategoryPerformanceDto>> GetCategoryPerformance();
        Task<List<TopProductDto>> GetTopProducts();
        Task<decimal> SendOrdersChanging();
        Task<decimal> SendAvgOrderValue();
        Task<decimal> SendTotalProducts();
        Task<decimal> SendCustomersCount();
    }
}
