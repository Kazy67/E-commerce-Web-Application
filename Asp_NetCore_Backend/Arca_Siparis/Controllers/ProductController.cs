using Application.Dtos.ProductDtos;
using Application.IServices;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Arca_Siparis_API.Controllers
{
    [Route("[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [Authorize(Roles = "Employee, Manager")]
    public class ProductController : ControllerBase
    {
        private readonly IProductService _productService;
        private readonly IEmployeeService _employeeService;
        private readonly ICustomerService _customerService;
        public ProductController(IProductService productService, IEmployeeService employeeService, ICustomerService customerService)
        {
            _productService = productService;
            _employeeService = employeeService;
            _customerService = customerService;
        }

        [HttpGet("get-product-variants")]
        public async Task<IActionResult> GetRelatedVariantsOfProduct([FromQuery] string productId)
        {
            if (string.IsNullOrEmpty(productId))
            {
                return BadRequest(new { message = "Product ID cannot be null or empty" });
            }
            var relatedVariants = await _productService.GetProductVariants(productId);
            if (relatedVariants == null)
            {
                return Ok(new List<RelatedVariantDto>());
            }
            return Ok(relatedVariants);
        }

        [HttpGet("get-all-categories")]
        public async Task<IActionResult> GetAllCategories()
        {
            var categories = await _employeeService.GetAllCategories();
            if (categories.Count > 0)
            {
                return Ok(categories);
            }
            return Ok(categories);
        }

        [HttpGet("get-filtered-products")]
        public async Task<IActionResult> GetFilteredProducts(string? categoryId, string? searchText)
        {
            try
            {
                var filteredProducts = await _customerService.GetFilteredProducts(categoryId, searchText);
                if (filteredProducts == null || filteredProducts.Count == 0)
                {
                    return Ok(new List<ProductViewDto>());
                }
                return Ok(filteredProducts);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpPost("get-related-variants")]
        public async Task<IActionResult> GetRelatedVariants([FromBody] List<string> productIds)
        {
            try
            {
                var relatedVariants = await _customerService.GetRelatedVariants(productIds);
                if (relatedVariants == null)
                {
                    return Ok(new { message = "No related variants found." });
                }
                return Ok(relatedVariants);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to load related variants", error = ex.Message });
            }
        }

        [HttpGet("get-product-details")]
        public async Task<IActionResult> GetProductDetails(string id)
        {
            try
            {
                var productDetails = await _customerService.GetProductDetails(id);
                if (productDetails == null)
                {
                    return NotFound(new { message = "Product not found." });
                }
                return Ok(productDetails);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpGet("get-variant-counts")]
        public async Task<IActionResult> GetVariantCounts([FromQuery] string productId)
        {
            if (string.IsNullOrEmpty(productId))
            {
                return BadRequest(new { message = "Product ID cannot be null or empty" });
            }
            try
            {
                var count = await _productService.GetVariantCounts(productId);
                return Ok(count);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpDelete("delete-product")]
        public async Task<IActionResult> DeleteProductById([FromQuery] string productId)
        {
            if (string.IsNullOrEmpty(productId))
            {
                return BadRequest(new { message = "Product ID cannot be null or empty" });
            }
            try
            {
                var result = await _productService.ArchiveProduct(productId);
                if (result)
                {
                    return Ok(new { message = "Product deleted successfully." });
                }
                return NotFound(new { message = "Product not found." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpPost("dereactivate-product")]
        public async Task<IActionResult> DeactivateProduct([FromQuery] string productId)
        {
            if (string.IsNullOrEmpty(productId))
            {
                return BadRequest(new { message = "Product ID cannot be null or empty" });
            }
            try
            {
                var result = await _productService.DeReActivateProduct(productId);
                if (result)
                {
                    return Ok(new { message = "Product deactivated successfully." });
                }
                return NotFound(new { message = "Product not found." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpPost("update-product")]
        public async Task<IActionResult> UpdateProduct([FromBody] UpdateProductDto updateProduct, [FromQuery] string productId)
        {
            if (string.IsNullOrEmpty(productId))
            {
                return BadRequest(new { message = "productId cannot be empty" });
            }
            try
            {
                var result = await _productService.UpdateProduct(updateProduct, productId);
                if (result)
                {
                    return Ok(new { message = "Product updated successfully" });
                }
                return BadRequest(new { message = "Update dto or product id is invalid" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpPost("add-product-image")]
        public async Task<IActionResult> AddProductImage([FromForm] ImageDto image)
        {
            if (image == null || image.File == null || image.File.Length == 0)
            {
                return BadRequest(new { message = "Image cannot be null or empty" });
            }
            try
            {
                var result = await _productService.AddNewProductImage(image);
                if (result)
                {
                    return Ok(new { message = "Image added successfully" });
                }
                return BadRequest(new { message = "Failed to add image" });
            }
            catch (DbUpdateException dbEx)
            {
                Console.WriteLine(dbEx.InnerException?.Message);
                throw;
            }
        }
        [HttpDelete("delete-product-image")]
        public async Task<IActionResult> DeleteProductImage([FromQuery] string imageId)
        {
            try
            {
                var result = await _productService.DeleteProductImage(imageId);
                if (result)
                {
                    return Ok(new { message = "Image deleted successfully" });
                }
                return NotFound(new { message = "Image not found" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpGet("get-product-images")]
        public async Task<IActionResult> GetProductImages([FromQuery] string productId)
        {
            if (string.IsNullOrEmpty(productId))
            {
                return BadRequest(new { message = "Product ID cannot be null or empty" });
            }
            try
            {
                var images = await _productService.GetProductImages(productId);
                if (images == null || images.Count == 0)
                {
                    return Ok(new List<ImageDto>());
                }
                return Ok(images);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }
        [HttpPost("make-product-image-primary")]
        public async Task<IActionResult> MakeProductImagePrimary([FromQuery] string imageId, [FromQuery] string productId)
        {
            if (string.IsNullOrEmpty(imageId) || string.IsNullOrEmpty(productId))
            {
                return BadRequest(new { message = "Image ID and Product ID cannot be null or empty" });
            }
            try
            {
                var result = await _productService.MakeProductImagePrimary(imageId, productId);
                if (result)
                {
                    return Ok(new { message = "Image became primary successfully" });
                }
                return NotFound(new { message = "Image or Product not found" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }

        [HttpPost("update-product-variant")]
        public async Task<IActionResult> UpdateProductVariant([FromForm] UpdateVariantDto updateVariant)
        {
            if (updateVariant == null)
            {
                return BadRequest(new { message = "Update variant data cannot be null" });
            }
            try
            {
                var result = await _productService.UpdateProductVariant(updateVariant);
                if (result)
                {
                    return Ok(new { message = "Product variant updated successfully" });
                }
                return NotFound(new { message = "Product variant not found" });
            }
            catch (DbUpdateException dbEx)
            {
                Console.WriteLine(dbEx.InnerException?.Message);
                throw;
            }
        }

        [HttpDelete("delete-product-variant")]
        public async Task<IActionResult> DeleteProductVariant([FromQuery] string variantId)
        {
            if (string.IsNullOrEmpty(variantId))
            {
                return BadRequest(new { message = "Variant ID cannot be null or empty" });
            }
            try
            {
                var result = await _productService.DeleteVariantById(variantId);
                if (result)
                {
                    return Ok(new { message = "Product variant deleted successfully" });
                }
                return NotFound(new { message = "Product variant not found" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while processing your request.", error = ex.Message });
            }
        }
    }
}
