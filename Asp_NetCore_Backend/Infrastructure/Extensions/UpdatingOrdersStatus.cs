using Domain.Enums;
using Infrastructure.Data;

namespace Infrastructure.Extensions
{
    public static class UpdatingOrdersStatus
    {
        public static async Task<string> RenewOrdersStatus(AppDbContext _context)
        {
            var orders = _context.Orders.Where(o => o.Status == OrderStatus.Processing || o.Status == OrderStatus.Shipped).ToList();
            int updateNeeded = 0;
            foreach (var order in orders)
            {
                if (order.Status == OrderStatus.Processing && DateTime.Now - order.OrderDate > TimeSpan.FromDays(1))
                {
                    order.Status = OrderStatus.Shipped;
                    updateNeeded++;
                }
                if (order.Status == OrderStatus.Shipped && DateTime.Now - order.OrderDate > TimeSpan.FromDays(3))
                {
                    order.Status = OrderStatus.Delivered;
                    updateNeeded++;
                }
            }
            if (updateNeeded == 0)
            {
                return "All orders statuses up-to-date";
            }
            _context.SaveChanges();
            return "Orders status updated successfully";
        }
    }
}
