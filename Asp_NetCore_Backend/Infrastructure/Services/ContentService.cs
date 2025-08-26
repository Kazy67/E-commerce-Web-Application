using Application.IServices;
using Microsoft.AspNetCore.Http;

namespace Infrastructure.Services
{
    public class ContentService : IContentService
    {
        public bool CheckImageExtensions(string fileName)
        {
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp", "avif" };
            var extension = Path.GetExtension(fileName).ToLower();
            if (!allowedExtensions.Contains(extension))
                return false;
            return true;
        }

        public async Task<string> UploadImage(string categoryName, string fileName, IFormFile file)
        {
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/images/" + categoryName);
            if (!Directory.Exists(uploadsFolder))
            {
                Directory.CreateDirectory(uploadsFolder);
            }
            var uniqueFileName = Guid.NewGuid().ToString() + Path.GetExtension(fileName);
            var filePath = Path.Combine(uploadsFolder, uniqueFileName);
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }
            var relativePath = $"/images/{categoryName}/{uniqueFileName}";
            return relativePath;
        }

        public async Task<(string imagePath, string iconPath)> UploadImageWithIcon(string categoryName, string fileName, IFormFile file, IFormFile iconFile)
        {
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/images/" + categoryName);
            if (!Directory.Exists(uploadsFolder))
            {
                Directory.CreateDirectory(uploadsFolder);
            }
            var uniqueFileName = Guid.NewGuid().ToString() + Path.GetExtension(fileName);
            var filePath = Path.Combine(uploadsFolder, uniqueFileName);
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }
            var iconFileName = Guid.NewGuid().ToString() + Path.GetExtension(iconFile.FileName);
            var iconFilePath = Path.Combine(uploadsFolder, iconFileName);
            using (var stream = new FileStream(iconFilePath, FileMode.Create))
            {
                await iconFile.CopyToAsync(stream);
            }
            var relativePath = $"/images/{categoryName}/{uniqueFileName}";
            var iconPath = $"/images/{categoryName}/{iconFileName}";

            return (relativePath, iconPath);
        }
    }
}
