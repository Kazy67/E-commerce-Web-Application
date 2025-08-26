using Application.Dtos.EmployeeDtos;
using Application.Dtos.ProductDtos;
using Application.IServices;
using Domain.Entities.Products;
using Infrastructure.Data;
using Mapster;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class EmployeeService : IEmployeeService
    {
        private readonly AppDbContext _context;
        private readonly IContentService _contentService;
        public EmployeeService(AppDbContext context, IContentService contentService)
        {
            _context = context;
            _contentService = contentService;
        }

        public async Task<bool> AddNewImage(List<ImageDto> imageDtos)
        {
            if (imageDtos == null || imageDtos.Count == 0)
                return false;
            if (imageDtos[0].File == null || imageDtos[0].File.Length == 0)
            {
                return false;
            }
            if (!imageDtos.Any(dto => _contentService.CheckImageExtensions(dto.File.FileName)))
                return false;

            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId == imageDtos[0].ProductId);
            if (product == null) return false;
            var category = await _context.Categories.FirstOrDefaultAsync(c => c.CategoryId == product.CategoryId);
            var categoryName = category.Name;
            foreach (ImageDto dto in imageDtos)
            {
                var image = dto.Adapt<ProductImage>();
                image.IsPrimary = dto.IsPrimary;
                var relativePath = await _contentService.UploadImage(categoryName, dto.File.FileName, dto.File);
                image.ImagePath = relativePath;
                _context.ProductImages.Add(image);
            }
            var result = await _context.SaveChangesAsync();
            if (result <= 0) return false;
            return true;
        }

        public async Task<bool> AddNewVariant(VariantDto variantDto)
        {
            var isAcceptable = _contentService.CheckImageExtensions(variantDto.File.FileName);
            if (!isAcceptable)
                return false;
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductId == variantDto.ProductId);
            var category = await _context.Categories.FirstOrDefaultAsync(c => c.CategoryId == product.CategoryId);
            var relativePath = await _contentService.UploadImage(category.Name, variantDto.File.FileName, variantDto.File);
            var productVariant = variantDto.Adapt<ProductVariant>();
            productVariant.ImagePath = relativePath;
            _context.ProductVariants.Add(productVariant);
            var result = await _context.SaveChangesAsync();
            if (result > 0) return true;
            return false;
        }

        public async Task<bool> CreateNewCategory(CategoryDto categoryDto)
        {
            var isAcceptable = _contentService.CheckImageExtensions(categoryDto.File.FileName);
            if (!isAcceptable)
                return false;
            var isAcceptableIcon = _contentService.CheckImageExtensions(categoryDto.IconFile.FileName);
            if (!isAcceptableIcon)
                return false;
            (var relativePath, var iconPath) = await _contentService.UploadImageWithIcon(categoryDto.Name, categoryDto.File.FileName, categoryDto.File, categoryDto.IconFile);
            var category = categoryDto.Adapt<Category>();
            category.ImagePath = relativePath;
            category.IconPath = iconPath;
            _context.Categories.Add(category);
            var result = await _context.SaveChangesAsync();
            if (result > 0)
                return true;
            return false;
        }

        public async Task<(bool, string)> CreateNewProduct(ProductDto productDto)
        {
            var product = productDto.Adapt<Product>();
            product.isActive = true;  // Default value
            _context.Products.Add(product);
            var result = await _context.SaveChangesAsync();
            if (result > 0) return (true, product.ProductId.ToString());
            return (false, null);
        }

        public async Task<List<CategoryViewDto>> GetAllCategories()
        {
            try
            {
                var allCategories = await _context.Categories.ToListAsync();
                var allCategoriesDto = allCategories.Adapt<List<CategoryViewDto>>();
                return allCategoriesDto;
            }
            catch (Exception ex)
            {
                return new List<CategoryViewDto>();
            }
        }

        public async Task<EmployeeInfoDto> GetEmployeeById(string userId)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId.ToString() == userId);
            if (user == null)
                return null;
            var employee = await _context.Employees.FirstOrDefaultAsync(e => e.UserId.ToString() == userId);
            if (employee == null)
                return null;
            var employeeInfo = user.Adapt<EmployeeInfoDto>();
            employeeInfo.EmployeeId = employee.EmployeeId.ToString();
            employeeInfo.PhoneNumber = employee.PhoneNumber;
            employeeInfo.Address = employee.Address;
            employeeInfo.Position = employee.Position;
            employeeInfo.Department = employee.Department;
            employeeInfo.HireDate = employee.HireDate.ToString("yyyy/MM/dd");
            employeeInfo.IsActive = employee.isActive;

            return employeeInfo;
        }

        public async Task<ProductDto> GetProductById(string id)
        {
            if (!Guid.TryParse(id, out var guidId))
            {
                return null;
            }
            var product = await _context.Products.FindAsync(guidId);
            if (product == null)
            {
                return null;
            }
            var productDto = product.Adapt<ProductDto>();
            return productDto;
        }

        public async Task<bool> UpdateEmployeeProfile(EmployeeProfileDto profileDto, string userId)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId.ToString() == userId);
            if (user == null)
                return false;
            var employee = await _context.Employees.FirstOrDefaultAsync(e => e.UserId.ToString() == userId);
            if (employee == null)
                return false;
            var relativePath = "";
            if (profileDto.ProfileImg != null && !string.IsNullOrWhiteSpace(profileDto.ProfileImg.FileName))
            {
                var isAcceptable = _contentService.CheckImageExtensions(profileDto.ProfileImg.FileName);
                if (!isAcceptable)
                    return false;
                relativePath = await _contentService.UploadImage("Employee", profileDto.ProfileImg.FileName, profileDto.ProfileImg);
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
                if (!string.IsNullOrWhiteSpace(profileDto.PhoneNumber))
                    employee.PhoneNumber = profileDto.PhoneNumber;
                if (!string.IsNullOrWhiteSpace(profileDto.Address))
                    employee.Address = profileDto.Address;
                if (!string.IsNullOrWhiteSpace(profileDto.Password))
                {
                    var hashedPassword = BCrypt.Net.BCrypt.HashPassword(profileDto.Password);
                    user.HashedPassword = hashedPassword;
                }
                _context.Users.Update(user);
                var result1 = await _context.SaveChangesAsync();
                _context.Employees.Update(employee);
                var result2 = await _context.SaveChangesAsync();
                if (result1 > 0 || result2 > 0)
                {
                    await transaction.CommitAsync();
                    return true;
                }
                return false;
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return false;
            }
        }
    }
}
