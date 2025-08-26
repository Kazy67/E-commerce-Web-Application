using Application.Dtos.ProductDtos;
using Application.IServices;
using Domain.Entities.Products;
using Infrastructure.Data;
using Mapster;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class ProductService : IProductService
    {
        private readonly AppDbContext _context;
        private readonly IContentService _contentService;
        public ProductService(AppDbContext context, IContentService contentService)
        {
            _context = context;
            _contentService = contentService;
        }

        public async Task<bool> AddNewProductImage(ImageDto image)
        {
            if (image == null)
                return false;
            var isAccessible = _contentService.CheckImageExtensions(image.File.FileName);
            if (!isAccessible)
                return false;
            var categoryId = await _context.Products.Where(p => p.ProductId == image.ProductId).Select(p => p.CategoryId).FirstOrDefaultAsync();
            var category = await _context.Categories.FirstOrDefaultAsync(c => c.CategoryId == categoryId);
            if (category == null)
                return false;
            var relativePath = await _contentService.UploadImage(category.Name, image.File.FileName, image.File);
            var entityImage = image.Adapt<ProductImage>();
            entityImage.IsPrimary = image.IsPrimary;
            entityImage.ImagePath = relativePath;
            if (image.IsPrimary)
            {
                var primaryImage = await _context.ProductImages.FirstOrDefaultAsync(i => i.ProductId == image.ProductId && i.IsPrimary);
                primaryImage.IsPrimary = false;
                _context.ProductImages.Update(primaryImage);
            }
            _context.ProductImages.Add(entityImage);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> ArchiveProduct(string productId)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId.ToString() == productId);
            if (product == null)
            {
                return false;
            }
            product.isArchived = true;
            _context.Products.Update(product);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> DeleteProductImage(string imageId)
        {
            if (string.IsNullOrWhiteSpace(imageId))
            {
                return false;
            }
            var image = await _context.ProductImages.FirstOrDefaultAsync(i => i.ImageId.ToString() == imageId);
            if (image == null)
            {
                return false;
            }
            var filePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", image.ImagePath.TrimStart('/'));
            if (File.Exists(filePath))
            {
                File.Delete(filePath);
            }
            _context.ProductImages.Remove(image);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> DeleteVariantById(string variantId)
        {
            var variant = await _context.ProductVariants.FirstOrDefaultAsync(v => v.VariantId.ToString() == variantId);
            if (variant == null)
            {
                return false;
            }
            _context.ProductVariants.Remove(variant);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> DeReActivateProduct(string productId)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId.ToString() == productId);
            if (product == null)
            {
                return false;
            }
            if (product.isActive)
            {
                product.isActive = false;
            }
            else
            {
                product.isActive = true;
            }
            _context.Products.Update(product);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<List<GetImageDto>> GetProductImages(string productId)
        {
            var images = await _context.ProductImages.Where(i => i.ProductId.ToString() == productId).ToListAsync();
            if (images == null || !images.Any())
            {
                return null;
            }
            var imageDtos = images.Adapt<List<GetImageDto>>();
            return imageDtos;
        }

        public async Task<List<RelatedVariantDto>> GetProductVariants(string productId)
        {
            var relatedVariants = new List<RelatedVariantDto>();
            var variants = await _context.ProductVariants.Where(v => v.ProductId.ToString() == productId).ToListAsync();
            if (variants == null || !variants.Any())
            {
                return null;
            }
            relatedVariants = variants.Adapt<List<RelatedVariantDto>>();
            return relatedVariants;
        }

        public async Task<int> GetVariantCounts(string productId)
        {
            var count = await _context.ProductVariants.Where(v => v.ProductId.ToString() == productId).CountAsync();
            return count;
        }

        public async Task<bool> MakeProductImagePrimary(string imageId, string productId)
        {
            var image = await _context.ProductImages.FirstOrDefaultAsync(i => i.ImageId.ToString() == imageId);
            if (image == null)
            {
                return false;
            }
            image.IsPrimary = true;
            var primaryImage = await _context.ProductImages.FirstOrDefaultAsync(i => i.ProductId.ToString() == productId && i.IsPrimary);
            if (primaryImage != null)
            {
                primaryImage.IsPrimary = false;
                _context.ProductImages.Update(primaryImage);
            }
            _context.ProductImages.Update(image);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> UpdateProduct(UpdateProductDto updateProduct, string productId)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId.ToString() == productId);
            if (product == null)
                return false;
            if (!string.IsNullOrWhiteSpace(updateProduct.Name))
                product.Name = updateProduct.Name;
            if (!string.IsNullOrWhiteSpace(updateProduct.Description))
                product.Description = updateProduct.Description;
            if (updateProduct.Price != null && product.Price != updateProduct.Price)
                product.Price = (decimal)updateProduct.Price;
            if (updateProduct.DiscountPrice != null && product.DiscountPrice != updateProduct.DiscountPrice && updateProduct.DiscountPrice != 0)
                product.DiscountPrice = (decimal)updateProduct.DiscountPrice;
            if (updateProduct.StockQuantity != null && product.StockQuantity != updateProduct.StockQuantity)
                product.StockQuantity = (int)updateProduct.StockQuantity;
            product.LastUpdatedDateTime = DateTime.Now;
            _context.Products.Update(product);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> UpdateProductVariant(UpdateVariantDto updateVariant)
        {
            var variant = await _context.ProductVariants.FirstOrDefaultAsync(v => v.VariantId.ToString() == updateVariant.VariantId);
            if (variant == null)
            {
                return false;
            }
            if (!string.IsNullOrWhiteSpace(updateVariant.Color) && variant.Color != updateVariant.Color)
                variant.Color = updateVariant.Color;
            if (!string.IsNullOrWhiteSpace(updateVariant.Size) && variant.Size != updateVariant.Size)
                variant.Size = updateVariant.Size;
            if (updateVariant.VariantImage != null)
            {
                var isAccessible = _contentService.CheckImageExtensions(updateVariant.VariantImage.FileName);
                if (!isAccessible)
                {
                    return false;
                }
                var categoryId = await _context.Products.Where(p => p.ProductId == variant.ProductId).Select(p => p.CategoryId).FirstOrDefaultAsync();
                var category = await _context.Categories.FirstOrDefaultAsync(c => c.CategoryId == categoryId);
                if (category == null)
                {
                    return false;
                }
                var relativePath = await _contentService.UploadImage(category.Name, updateVariant.VariantImage.FileName, updateVariant.VariantImage);
                variant.ImagePath = relativePath;
            }
            if (updateVariant.StockQuantity != null && variant.StockQuantity != updateVariant.StockQuantity)
                variant.StockQuantity = (int)updateVariant.StockQuantity;
            _context.ProductVariants.Update(variant);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }
    }
}
