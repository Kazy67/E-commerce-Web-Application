namespace Application.Dtos.Business
{
    public class DailyActivityDto
    {
        public string? ActivityId { get; set; }
        public string WorkDate { get; set; }
        public decimal HoursWorked { get; set; }
        public string Summary { get; set; }
        public string? IsReviewed { get; set; }
    }
}
