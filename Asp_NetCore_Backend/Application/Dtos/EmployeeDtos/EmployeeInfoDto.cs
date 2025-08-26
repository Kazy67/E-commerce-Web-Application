namespace Application.Dtos.EmployeeDtos
{
    public class EmployeeInfoDto
    {
        public string UserId { get; set; }
        public string EmployeeId { get; set; }
        public string UserName { get; set; }
        public string Email { get; set; }
        public string? ProfileImagePath { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
        public string Position { get; set; }
        public string Department { get; set; }
        public string HireDate { get; set; }
        public bool? IsActive { get; set; }
    }
}
