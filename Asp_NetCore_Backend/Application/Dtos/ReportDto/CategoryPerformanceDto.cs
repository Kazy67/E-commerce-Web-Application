namespace Application.Dtos.ReportDto
{
    public class CategoryPerformanceDto
    {
        public string CategoryName { get; set; }
        public decimal Revenue { get; set; }
        public int ProductCount { get; set; }
        public decimal AverageRating { get; set; }
    }
}
