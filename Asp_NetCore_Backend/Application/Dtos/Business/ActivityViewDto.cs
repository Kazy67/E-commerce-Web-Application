namespace Application.Dtos.Business
{
    public class ActivityViewDto
    {
        public string ActivityId { get; set; }
        public string EmployeeId { get; set; }
        public string WorkDate { get; set; }
        public string FilledDate { get; set; }
        public decimal HoursWorked { get; set; }
        public string Summary { get; set; }
        public bool IsReviewed { get; set; }
        public string UserName { get; set; }
        public string Position { get; set; }
        public string Department { get; set; }
    }
}
