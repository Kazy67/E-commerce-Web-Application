namespace Application.Dtos.EmployeeDtos
{
    public class CreateEmployeeDto
    {
        public string UserName { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public string Address { get; set; }
        public string Position { get; set; }
        public string Department { get; set; }
        public string Password { get; set; }
    }
}
