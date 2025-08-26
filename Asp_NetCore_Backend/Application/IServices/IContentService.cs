using Microsoft.AspNetCore.Http;

namespace Application.IServices
{
    public interface IContentService
    {
        bool CheckImageExtensions(string fileName);
        Task<string> UploadImage(string categoryName, string fileName, IFormFile file);
        Task<(string imagePath, string iconPath)> UploadImageWithIcon(string categoryName, string fileName, IFormFile file, IFormFile iconFile);
    }
}
