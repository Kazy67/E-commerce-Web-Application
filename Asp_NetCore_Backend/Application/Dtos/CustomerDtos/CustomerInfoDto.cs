namespace Application.Dtos.CustomerDtos
{
    public class CustomerInfoDto
    {
        public string UserId { get; set; }
        public string CustomerId { get; set; }
        public string UserName { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public string City { get; set; }
        public string District { get; set; }
        public string Neighborhood { get; set; }
        public string PostCode { get; set; }
        public string Address { get; set; }
        public string? ProfileImagePath { get; set; }
    }
}
