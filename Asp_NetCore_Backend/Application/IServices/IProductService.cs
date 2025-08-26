using Application.Dtos.ProductDtos;

namespace Application.IServices
{
    public interface IProductService
    {
        Task<List<RelatedVariantDto>> GetProductVariants(string productId);
        Task<int> GetVariantCounts(string productId);
        Task<bool> ArchiveProduct(string productId);
        Task<bool> DeReActivateProduct(string productId);
        Task<bool> UpdateProduct(UpdateProductDto updateProduct, string productId);
        Task<bool> AddNewProductImage(ImageDto image);
        Task<bool> DeleteProductImage(string imageId);
        Task<List<GetImageDto>> GetProductImages(string productId);
        Task<bool> MakeProductImagePrimary(string imageId, string productId);
        Task<bool> UpdateProductVariant(UpdateVariantDto updateVariant);
        Task<bool> DeleteVariantById(string variantId);
    }
}
