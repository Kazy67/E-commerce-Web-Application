namespace Application.Dtos.ProductDtos
{
    public class ReviewDto
    {
        public int Rating { get; set; }
        public string? Comment { get; set; }
        public Guid ProductId { get; set; }
        public Guid? CustomerId { get; set; }
    }
}
