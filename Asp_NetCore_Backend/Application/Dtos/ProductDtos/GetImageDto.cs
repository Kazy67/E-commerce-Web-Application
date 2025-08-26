namespace Application.Dtos.ProductDtos
{
    public class GetImageDto
    {
        public string ImageId { get; set; }
        public string ImagePath { get; set; }
        public string? AltText { get; set; }
        public bool IsPrimary { get; set; }
        public string ProductId { get; set; }
    }
}
