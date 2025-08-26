using Application.Dtos.ReportDto;
using Application.IServices;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class ReportsService : IReportsService
    {
        private readonly AppDbContext _context;
        public ReportsService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<CategoryPerformanceDto>> GetCategoryPerformance()
        {
            var categories = await _context.Categories.ToListAsync();
            var orderItems = await _context.OrderItems.ToListAsync();
            var reviews = await _context.ProductReviews.ToListAsync();
            var orderedProductIds = orderItems.Select(oi => oi.ProductId).Distinct().ToList();
            var orderedProducts = await _context.Products.Where(p => orderedProductIds.Contains(p.ProductId)).ToListAsync();
            if (categories.Count == 0 || orderItems.Count == 0)
            {
                return null;
            }
            var categoryPerformanceDtos = new List<CategoryPerformanceDto>();
            var categoryNames = categories.Select(c => c.Name).ToList();
            foreach (var categoryName in categoryNames)
            {
                categoryPerformanceDtos.Add(new CategoryPerformanceDto
                {
                    CategoryName = categoryName,
                    Revenue = orderItems.Where(oi => orderedProducts.Any(p => p.Category.Name == categoryName && p.ProductId == oi.ProductId))
                                             .Sum(oi => oi.TotalPrice),
                    ProductCount = orderItems.Where(oi => orderedProducts.Any(p => p.Category.Name == categoryName && p.ProductId == oi.ProductId))
                    .Sum(oi => oi.Quantity),
                    AverageRating = (decimal)reviews.Where(r => orderedProducts.Any(p => p.ProductId == r.ProductId && p.Category.Name == categoryName))
                        .Select(r => (decimal?)r.Rating).DefaultIfEmpty(0).Average()
                });
            }
            return categoryPerformanceDtos;
        }

        public async Task<List<RevenueDto>> GetMonthlyRevenue()
        {
            var thisYear = DateTime.Now.Year;
            var payments = await _context.Payments.Where(p => p.CreatedAt.Year == thisYear && p.Status == PaymentStatus.Success)
                .OrderBy(p => p.CreatedAt.Month).ToListAsync();
            var revenueDtos = new List<RevenueDto>();
            decimal totalRevenue = 0;
            int? pastMonth = null;
            for (int i = 0; i < payments.Count(); i++)
            {
                var currentMonth = payments[i].CreatedAt.Month;
                if (pastMonth == null)
                {
                    pastMonth = currentMonth;
                }

                if (pastMonth == currentMonth)
                {
                    totalRevenue += payments[i].Amount;
                }
                else
                {
                    revenueDtos.Add(new RevenueDto
                    {
                        Month = pastMonth.Value.ToString(),
                        TotalRevenue = totalRevenue
                    });
                    pastMonth = currentMonth;
                    totalRevenue = payments[i].Amount;
                }
            }
            if (pastMonth != null)
            {
                revenueDtos.Add(new RevenueDto
                {
                    Month = pastMonth.Value.ToString(),
                    TotalRevenue = totalRevenue
                });
            }
            return revenueDtos;
        }

        public async Task<List<OrderStatusDto>> GetOrderStatusDistribution()
        {
            var orders = await _context.Orders.OrderBy(o => o.Status).ToListAsync();
            if (orders.Count == 0)
            {
                return null;
            }
            var orderStatusDtos = new List<OrderStatusDto>();
            orderStatusDtos.Add(new OrderStatusDto
            {
                Status = OrderStatus.Processing.ToString(),
                Count = orders.Count(o => o.Status == OrderStatus.Processing)
            });
            orderStatusDtos.Add(new OrderStatusDto
            {
                Status = OrderStatus.Shipped.ToString(),
                Count = orders.Count(o => o.Status == OrderStatus.Shipped)
            });
            orderStatusDtos.Add(new OrderStatusDto
            {
                Status = OrderStatus.Delivered.ToString(),
                Count = orders.Count(o => o.Status == OrderStatus.Delivered)
            });
            orderStatusDtos.Add(new OrderStatusDto
            {
                Status = OrderStatus.Cancelled.ToString(),
                Count = orders.Count(o => o.Status == OrderStatus.Cancelled)
            });
            return orderStatusDtos;
        }

        public async Task<List<TopProductDto>> GetTopProducts()
        {
            var orderItems = await _context.OrderItems.ToListAsync();
            if (orderItems.Count == 0)
            {
                return null;
            }
            var productIds = orderItems.Select(oi => oi.ProductId).Distinct().ToList();
            var entityProducts = await _context.Products.Where(p => productIds.Contains(p.ProductId)).ToListAsync();
            var categories = await _context.Categories.ToListAsync();
            var top5Products = orderItems
                .GroupBy(oi => oi.ProductId)
                .Select(g => new
                {
                    ProductId = g.Key,
                    UnitsSold = g.Sum(oi => oi.Quantity),
                    Revenue = g.Sum(oi => oi.TotalPrice)
                })
                .OrderByDescending(g => g.UnitsSold)
                .Take(5)
                .ToList();
            var topProductDtos = new List<TopProductDto>();
            foreach (var topProduct in top5Products)
            {
                var product = entityProducts.FirstOrDefault(p => p.ProductId == topProduct.ProductId);
                if (product != null)
                {
                    topProductDtos.Add(new TopProductDto
                    {
                        Name = product.Name,
                        Category = categories.FirstOrDefault(c => c.CategoryId == product.CategoryId)?.Name ?? "Unknown",
                        UnitsSold = topProduct.UnitsSold,
                        Revenue = topProduct.Revenue,
                    });
                }
            }
            return topProductDtos;
        }

        public async Task<decimal> SendAvgOrderValue()
        {
            var currentMonth = DateTime.Now.Month;
            var orders = await _context.Orders.Where(o => o.OrderDate.Month == currentMonth)
                .ToListAsync();
            if (orders.Count == 0)
                return 0;
            var avgOrderValue = orders.Average(o => o.TotalAmount);
            return avgOrderValue;
        }

        public async Task<decimal> SendCustomersCount()
        {
            var customersCount = await _context.Customers.CountAsync();
            if (customersCount == null || customersCount == 0)
            {
                return 0;
            }
            return customersCount;
        }

        public async Task<decimal> SendOrdersChanging()
        {
            var currentYear = DateTime.Now.Year;
            var currentMonth = DateTime.Now.Month;
            var currentMonthOrders = await _context.Orders.Where(o => o.OrderDate.Month == currentMonth && o.OrderDate.Year == currentYear)
                .CountAsync();

            if (currentMonthOrders == null || currentMonthOrders == 0)
            {
                return 0;
            }
            var lastMonth = currentMonth == 1 ? 12 : currentMonth - 1;
            var lastYear = currentMonth == 1 ? currentYear - 1 : currentYear;
            var lastMonthOrders = await _context.Orders.Where(o => o.OrderDate.Month == lastMonth && o.OrderDate.Year == lastYear)
                .CountAsync();
            if (lastMonthOrders == null || lastMonthOrders == 0)
            {
                return 100;
            }
            var increasePercentage = (currentMonthOrders - lastMonthOrders) / (decimal)lastMonthOrders * 100;
            return increasePercentage;
        }

        public async Task<decimal> SendTotalProducts()
        {
            var totalProducts = await _context.Products.CountAsync();
            if (totalProducts == null || totalProducts == 0)
            {
                return 0;
            }
            return totalProducts;
        }
    }
}
