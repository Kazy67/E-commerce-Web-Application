namespace Application.Dtos.OrderDtos
{
    public class ProductReviewDto
    {
        public string ReviewId { get; set; }
        public int Rating { get; set; }
        public string? Comment { get; set; }
        public string ReviewDate { get; set; }
        public string ProductId { get; set; }
        public string CustomerId { get; set; }
        public string UserName { get; set; }
    }
}
