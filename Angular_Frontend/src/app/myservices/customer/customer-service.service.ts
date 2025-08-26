import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthServiceService } from '../auth/auth-service.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { CategoryView } from '../../pages/dashboard/customer-dashboard';
import { FilteredProducts, RelatedVariants } from '../../pages/myPages/customer/list-products.component';
import { ProductDetails } from '../../pages/myPages/customer/product-details.component';
import { UserInfo } from '../../layout/component/app.topbar';
import { UpdateAddressRequest } from '../../pages/myPages/customer/update-address.component';
import { Order, OrderItem, PaymentRequest, SavedCard } from '../../pages/myPages/customer/payment-page.component';
import { ProductReview } from '../../pages/myPages/customer/my-orders.component';


export interface CategoryItem {
  name: string;
  categoryId?: string;
}

export interface BasketItem {
  basketItemId?: string;
  productId: string;
  variantId?: string;
  productName: string;
  quantity: number;
  price: number;
  totalPrice: number;
  color?: string | null;
  size?: string | null;
  imagePath?: string | null;
  selected?: boolean;
}

export interface ProductCommentReview {
  reviewId: string;
  rating: number;
  comment?: string;
  reviewDate: string;
  productId: string;
  customerId: string;
  userName: string;
}

@Injectable({
  providedIn: 'root'
})
export class CustomerServiceService {

  private categoriesSubject = new BehaviorSubject<CategoryItem[]>([]);
  categories$ = this.categoriesSubject.asObservable();

  constructor(private http: HttpClient, private authService: AuthServiceService) { }

  baseUrl: string = 'https://localhost:7087/Customer';

  getAuthorizationHeaders() {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }
  getAllCategories(): Observable<CategoryView[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<CategoryView[]>(`${this.baseUrl}/get-all-categories`, { headers });
  }

  setCategoryItems(categories: CategoryItem[]) {
    this.categoriesSubject.next(categories);
  }
  getFilteredProducts(categoryId: string, searchText: string): Observable<FilteredProducts[]>{
    const headers = this.getAuthorizationHeaders();
    return this.http.get<FilteredProducts[]>(`${this.baseUrl}/get-filtered-products?categoryId=${categoryId}&searchText=${searchText}`, { headers });
  }

  getRelatedVariants(productIds: string[]): Observable<RelatedVariants[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<RelatedVariants[]>(`${this.baseUrl}/get-related-variants`, productIds, { headers});
  }

  getProductDetails(productId: string): Observable<ProductDetails>{
    const headers = this.getAuthorizationHeaders();
    return this.http.get<ProductDetails>(`${this.baseUrl}/get-product-details?id=${productId}`, { headers });
  }

  getUserInfo(): Observable<UserInfo>{
    if (!this.authService.isLoggedIn)
      throw new Error('User is not logged in');
    const headers = this.getAuthorizationHeaders();
    return this.http.get<UserInfo>(`${this.baseUrl}/get-current-user`, { headers });
  }
  
  updateCustomerAddress(updatedAddress: UpdateAddressRequest): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<{message: string}>(`${this.baseUrl}/update-customer-address`, updatedAddress, { headers});

  }

  updateProfile(formData: FormData): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<{message: string}>(`${this.baseUrl}/update-customer-profile`, formData, { headers });
  }

  addToBasket(basketItem: BasketItem): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<any>(`${this.baseUrl}/add-basket-item`, basketItem, { headers });
  }

  getBasketItems(): Observable<BasketItem[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<BasketItem[]>(`${this.baseUrl}/get-all-basket-items`, { headers });
  }

  decreaseBasketItemQuantity(basketItemId: string): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<{message: string}>(`${this.baseUrl}/decrease-basket-quantity?basketItemId=${basketItemId}`, {}, { headers });
  }

  increaseBasketItemQuantity(basketItemId: string): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<{message: string}>(`${this.baseUrl}/increase-basket-quantity?basketItemId=${basketItemId}`, {}, { headers });
  }

  removeBasketItem(basketItemId: string): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();
    return this.http.delete<{message: string}>(`${this.baseUrl}/remove-basket-item?basketItemId=${basketItemId}`, { headers });
  }

  removeSelectedBasketItems(basketItemIds: string[]): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();
    return this.http.delete<{message: string}>(`${this.baseUrl}/remove-selected-basket-items`, { body:  basketItemIds , headers });
  }

  createOrder(orderData: Order): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<any>(`${this.baseUrl}/create-order`, orderData, { headers });
  }

  createOrderItems(orderItems: OrderItem[], orderId: string): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<{message: string}>(`${this.baseUrl}/create-order-items?orderId=${orderId}`, orderItems, { headers });
  }

  processPayment(paymentData: PaymentRequest): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();

    const paymentDto = {
      ...paymentData,
      amount: paymentData.amount.toFixed(2)
    };
    return this.http.post<{message: string}>(`${this.baseUrl}/process-payment`, paymentDto, { headers });
  }

  getSavedCards(customerId: string): Observable<SavedCard[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<SavedCard[]>(`${this.baseUrl}/get-saved-cards?customerId=${customerId}`, { headers });
  }

  confirmPayment(orderId: string, confirmDigits: string): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    const params = new HttpParams().set('orderId', orderId).set('confirmDigits', confirmDigits);
    return this.http.post<any>(`${this.baseUrl}/confirm-payment`, {}, { headers, params });
  }

  getBasketItemCount(): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<any>(`${this.baseUrl}/basket-items-quantity`, { headers });
  }

  toggleBasketItem(basketItemId: string): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<any>(`${this.baseUrl}/toggle-basket-item-select?basketItemId=${basketItemId}`, {}, { headers });
  }

  getMyOrders(): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<any>(`${this.baseUrl}/get-my-orders`, { headers });
  }

  addProductReview(data: ProductReview): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<any>(`${this.baseUrl}/add-new-review`, data, { headers });
  }

  getProductReviews(productId: string): Observable<ProductCommentReview[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<ProductCommentReview[]>(`${this.baseUrl}/get-product-reviews?productId=${productId}`, { headers });
  }

  markOrderAsFailed(orderId: string): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<any>(`${this.baseUrl}/failed-payment?orderId=${orderId}`, {}, { headers });
  }

} 
