namespace Application.Dtos.ProductDtos
{
    public class CategoryViewDto
    {
        public Guid CategoryId { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public string ImagePath { get; set; }
        public string IconPath { get; set; }
    }
}
