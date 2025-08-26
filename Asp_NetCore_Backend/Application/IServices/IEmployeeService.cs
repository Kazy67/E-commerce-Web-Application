using Application.Dtos.EmployeeDtos;
using Application.Dtos.ProductDtos;

namespace Application.IServices
{
    public interface IEmployeeService
    {
        Task<bool> CreateNewCategory(CategoryDto categoryDto);
        Task<(bool, string)> CreateNewProduct(ProductDto productDto);
        Task<bool> AddNewImage(List<ImageDto> imageDtos);
        Task<bool> AddNewVariant(VariantDto variantDto);
        Task<List<CategoryViewDto>> GetAllCategories();
        Task<ProductDto> GetProductById(string id);
        Task<EmployeeInfoDto> GetEmployeeById(string userId);
        Task<bool> UpdateEmployeeProfile(EmployeeProfileDto employeeProfileDto, string userId);
    }
}
