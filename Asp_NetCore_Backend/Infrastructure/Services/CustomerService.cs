using Application.Dtos.CustomerDtos;
using Application.Dtos.ProductDtos;
using Application.IServices;
using Domain.Entities.Products;
using Infrastructure.Data;
using Mapster;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class CustomerService : ICustomerService
    {
        private readonly AppDbContext _context;
        private readonly IContentService _contentService;
        public CustomerService(AppDbContext context, IContentService contentService)
        {
            _context = context;
            _contentService = contentService;
        }

        public async Task<bool> AddNewReview(ReviewDto reviewDto)
        {
            var reviewProduct = reviewDto.Adapt<ProductReview>();
            _context.ProductReviews.Add(reviewProduct);
            var result = await _context.SaveChangesAsync();
            if (result > 0) return true;
            return false;
        }

        public async Task<CustomerInfoDto> GetCustomerInfo(string userId)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId.ToString() == userId);
            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId.ToString() == userId);
            if (user == null || customer == null)
            {
                return null;
            }
            var customerInfoDto = new CustomerInfoDto
            {
                UserId = user.UserId.ToString(),
                CustomerId = customer.CustomerId.ToString(),
                UserName = user.UserName,
                Email = user.Email,
                PhoneNumber = customer.PhoneNumber,
                City = customer.City,
                District = customer.District,
                Neighborhood = customer.Neighborhood,
                PostCode = customer.PostCode,
                Address = customer.Address,
                ProfileImagePath = user.ProfileImagePath
            };
            return customerInfoDto;
        }

        public async Task<List<ProductViewDto>> GetFilteredProducts(string categoryId, string? searchText)
        {
            var query = _context.Products.Include(p => p.Images.Where(i => i.IsPrimary)).AsQueryable();

            if (categoryId != null)
            {
                query = query.Where(p => p.CategoryId.ToString() == categoryId);
            }

            if (!string.IsNullOrWhiteSpace(searchText))
            {
                query = query.Where(p => p.Name.Contains(searchText) || p.Description.Contains(searchText));
            }

            query = query.Where(p => p.isArchived == false || p.isArchived == null);

            var products = await query.ToListAsync();

            List<ProductViewDto> productDtos = products.Adapt<List<ProductViewDto>>();
            foreach (var productDto in productDtos)
            {
                var primaryImage = products.FirstOrDefault(p => p.ProductId.ToString() == productDto.ProductId)?.Images.FirstOrDefault(i => i.IsPrimary);
                if (primaryImage != null)
                {
                    productDto.PrimaryImagePath = primaryImage.ImagePath;
                }
            }
            return productDtos;
        }

        public async Task<ProductDetailsDto> GetProductDetails(string productId)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId.ToString() == productId);
            if (product == null)
            {
                return null;
            }
            var productDetailsDto = product.Adapt<ProductDetailsDto>();
            var imagePaths = await _context.ProductImages.Where(i => i.ProductId.ToString() == productId)
                .Select(i => i.ImagePath)
                .ToListAsync();
            productDetailsDto.ImagePaths = imagePaths;
            var primaryImage = _context.ProductImages
                .Where(i => i.ProductId.ToString() == productId && i.IsPrimary)
                .Select(i => i.ImagePath)
                .FirstOrDefault();
            productDetailsDto.PrimaryImagePath = primaryImage;
            var variants = await _context.ProductVariants.Where(v => v.ProductId.ToString() == productId).ToListAsync();
            var variantsDto = variants.Adapt<List<ProductVariantDto>>();
            productDetailsDto.Variants = variantsDto;
            return productDetailsDto;
        }

        public async Task<List<RelatedVariantDto>> GetRelatedVariants(List<string> productIds)
        {
            List<RelatedVariantDto> relatedVariants = new List<RelatedVariantDto>();
            foreach (var productId in productIds)
            {
                var variants = await _context.ProductVariants.Where(v => v.ProductId.ToString() == productId).ToListAsync();
                foreach (var variant in variants)
                {
                    if (variant != null)
                    {
                        relatedVariants.Add(new RelatedVariantDto
                        {
                            VariantId = variant.VariantId.ToString(),
                            ProductId = productId,
                            Color = variant.Color,
                            Size = variant.Size,
                            StockQuantity = variant.StockQuantity,
                            SoldQuantity = variant.SoldQuantity
                        });
                    }
                }

            }
            if (relatedVariants.Count == 0)
            {
                return null;
            }
            return relatedVariants;
        }

        public async Task<bool> UpdateCustomerAddress(UpdatedAddressDto updatedAddress, string userId)
        {
            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId.ToString() == userId);
            if (customer == null)
            {
                return false;
            }
            customer = updatedAddress.Adapt(customer);
            _context.Customers.Update(customer);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
            {
                return true;
            }
            return false;
        }

        public async Task<bool> UpdateCustomerProfile(CustomerProfileDto profileDto, string userId)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId.ToString() == userId);
            if (user == null)
                return false;
            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.UserId.ToString() == userId);
            if (customer == null)
                return false;

            var relativePath = "";

            if (profileDto.ProfileImage != null && !string.IsNullOrWhiteSpace(profileDto.ProfileImage?.FileName))
            {
                var isAcceptable = _contentService.CheckImageExtensions(profileDto.ProfileImage.FileName);
                if (!isAcceptable)
                    return false;
                relativePath = await _contentService.UploadImage("Customers", profileDto.ProfileImage.FileName, profileDto.ProfileImage);
            }

            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                if (!string.IsNullOrWhiteSpace(profileDto.UserName))
                    user.UserName = profileDto.UserName;
                if (!string.IsNullOrWhiteSpace(profileDto.Email))
                    user.Email = profileDto.Email;
                if (!string.IsNullOrWhiteSpace(relativePath))
                    user.ProfileImagePath = relativePath;
                if (!string.IsNullOrWhiteSpace(profileDto.Password))
                {
                    var hashedPassword = BCrypt.Net.BCrypt.HashPassword(profileDto.Password);
                    user.HashedPassword = hashedPassword;
                }

                _context.Users.Update(user);
                var result1 = await _context.SaveChangesAsync();

                if (!string.IsNullOrWhiteSpace(profileDto.PhoneNumber))
                    customer.PhoneNumber = profileDto.PhoneNumber;

                _context.Customers.Update(customer);
                var result2 = await _context.SaveChangesAsync();
                if (result1 > 0 || result2 > 0)
                {
                    await transaction.CommitAsync();
                    return true;
                }
                else
                {
                    await transaction.RollbackAsync();
                    return false;
                }
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                return false;
            }
        }
    }
}
