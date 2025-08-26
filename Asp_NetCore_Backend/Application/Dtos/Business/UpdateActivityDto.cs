namespace Application.Dtos.Business
{
    public class UpdateActivityDto
    {
        public string ActivityId { get; set; }
        public decimal HoursWorked { get; set; }
        public string Summary { get; set; }
    }
}
