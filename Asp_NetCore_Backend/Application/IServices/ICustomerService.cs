using Application.Dtos.CustomerDtos;
using Application.Dtos.ProductDtos;

namespace Application.IServices
{
    public interface ICustomerService
    {
        Task<bool> AddNewReview(ReviewDto reviewDto);

        Task<List<ProductViewDto>> GetFilteredProducts(string categoryId, string? searchText);
        Task<List<RelatedVariantDto>> GetRelatedVariants(List<string> productIds);

        Task<ProductDetailsDto> GetProductDetails(string productId);

        Task<CustomerInfoDto> GetCustomerInfo(string userId);

        Task<bool> UpdateCustomerAddress(UpdatedAddressDto updatedAddress, string userId);

        Task<bool> UpdateCustomerProfile(CustomerProfileDto profileDto, string userId);
    }
}
