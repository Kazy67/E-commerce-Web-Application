import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthServiceService } from '../auth/auth-service.service';
import { CategoryView } from '../../pages/dashboard/customer-dashboard';
import { Observable } from 'rxjs';
import { FilteredProducts, RelatedVariants } from '../../pages/myPages/customer/list-products.component';
import { ProductDetails } from '../../pages/myPages/customer/product-details.component';
import { ProductImageDto, UpdateProductDto } from '../../pages/myPages/employee/update-product.component';

@Injectable({
    providedIn: 'root'
})
export class ProductsService {
    constructor(
        private http: HttpClient,
        private authService: AuthServiceService
    ) {}

    mainUrl: string = 'https://localhost:7087/Product';

    getAuthorizationHeaders() {
        const token = this.authService.getToken();
        return new HttpHeaders({
            Authorization: `Bearer ${token}`
        });
    }

    getAllCategories(): Observable<CategoryView[]> {
        const headers = this.getAuthorizationHeaders();
        return this.http.get<CategoryView[]>(`${this.mainUrl}/get-all-categories`, { headers });
    }

    getFilteredProducts(categoryId: string, searchText: string): Observable<FilteredProducts[]> {
        const headers = this.getAuthorizationHeaders();
        return this.http.get<FilteredProducts[]>(`${this.mainUrl}/get-filtered-products?categoryId=${categoryId}&searchText=${searchText}`, { headers });
    }

    getProductDetails(productId: string): Observable<ProductDetails> {
        const headers = this.getAuthorizationHeaders();
        return this.http.get<ProductDetails>(`${this.mainUrl}/get-product-details?id=${productId}`, { headers });
    }

    getProductVariants(productId: string): Observable<RelatedVariants[]> {
        const headers = this.getAuthorizationHeaders();
        return this.http.get<RelatedVariants[]>(`${this.mainUrl}/get-product-variants?productId=${productId}`, { headers });
    }

    getVariantCounts(productId: string): Observable<number> {
        const headers = this.getAuthorizationHeaders();
        return this.http.get<number>(`${this.mainUrl}/get-variant-counts?productId=${productId}`, { headers });
    }

    deleteProduct(productId: string): Observable<any> {
        const headers = this.getAuthorizationHeaders();
        return this.http.delete(`${this.mainUrl}/delete-product?productId=${productId}`, { headers });
    }

    deReActivateProduct(productId: string): Observable<any> {
        const headers = this.getAuthorizationHeaders();
        return this.http.post(`${this.mainUrl}/dereactivate-product?productId=${productId}`, {}, { headers });
    }

    updateProduct(data: UpdateProductDto, productId: string): Observable<any> {
        const headers = this.getAuthorizationHeaders();
        return this.http.post(`${this.mainUrl}/update-product?productId=${productId}`, data, { headers });
    }

    addProductImage(formData: FormData): Observable<any> {
        const headers = this.getAuthorizationHeaders();
        return this.http.post(`${this.mainUrl}/add-product-image`, formData, { headers });
    }

    deleteProductImage(imageId: string): Observable<any> {
        const headers = this.getAuthorizationHeaders();
        return this.http.delete(`${this.mainUrl}/delete-product-image?imageId=${imageId}`, { headers });
    }

    getProductImages(productId: string): Observable<ProductImageDto[]> {
        const headers = this.getAuthorizationHeaders();
        return this.http.get<ProductImageDto[]>(`${this.mainUrl}/get-product-images?productId=${productId}`, { headers });
    }

    makeProductImagePrimary(imageId: string, productId: string): Observable<any> {
        const headers = this.getAuthorizationHeaders();
        const params = new HttpParams().set('imageId', imageId).set('productId', productId);
        return this.http.post(`${this.mainUrl}/make-product-image-primary`, {}, { headers, params });
    }

    updateProductVariant(formData: FormData): Observable<any> {
        const headers = this.getAuthorizationHeaders();
        return this.http.post(`${this.mainUrl}/update-product-variant`, formData, { headers });
    }

    deleteProductVariant(variantId: string): Observable<any> {
        const headers = this.getAuthorizationHeaders();
        return this.http.delete(`${this.mainUrl}/delete-product-variant?variantId=${variantId}`, { headers });
    }
}
