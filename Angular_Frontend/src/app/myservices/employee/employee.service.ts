import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthServiceService } from '../auth/auth-service.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { CategoryViewDto, ImageDto, ProductDto } from '../../pages/myPages/employee/create-new-product.component';
import { EmployeeInfo } from '../../layout/component/app.topbar.employee';
import { OrderManageDto } from '../../pages/myPages/employee/orders.component';
import { CategoryPerformance, MonthlyRevenue, OrderStatus, TopProduct } from '../../pages/myPages/employee/statistics.component';
import { MeetingDto, UserNotificationDto } from '../../pages/myPages/employee/meetings.component';
import { DailyActivityDto, UpdateActivityDto } from '../../pages/myPages/employee/daily-activity.component';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  constructor(private http: HttpClient, private authService: AuthServiceService) {  }

  baseUrl: string = 'https://localhost:7087/Employee';


  getAuthorizationHeaders(): HttpHeaders{
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization' : `Bearer ${token}`
    });
  }

  addNewCategory(data: any): Observable<any>{
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/create-category`, data, {headers});
  }

  getAllCategories(): Observable<CategoryViewDto[]>{
    const headers = this.getAuthorizationHeaders();
    return this.http.get<CategoryViewDto[]>(`${this.baseUrl}/get-all-categories`, {headers});
  }

  addNewProduct(formData: ProductDto): Observable<{message: string, id: string}>{
    const headers = this.getAuthorizationHeaders();
    return this.http.post<{message : string, id: string}>(`${this.baseUrl}/create-product`, formData, {headers});
  }

  addNewImages(formData: FormData): Observable<{message : string}>{
    const headers = this.getAuthorizationHeaders();
    return this.http.post<{message : string}>(`${this.baseUrl}/upload-image`, formData, {headers});
  }

  findProductById(productId: string): Observable<ProductDto>{
    const headers = this.getAuthorizationHeaders();
    return this.http.get<ProductDto>(`${this.baseUrl}/get-product-by-id?id=${productId}`, {headers});
  }

  addProductVariant(variant: FormData): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();
    // Do not set Content-Type header for FormData, browser will set it automatically
    return this.http.post<{message: string}>(`${this.baseUrl}/add-product-variant`, variant, { headers });
  }

  getEmployeeInfo(): Observable<EmployeeInfo> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<EmployeeInfo>(`${this.baseUrl}/get-employee-info`, {headers});
  }

  updateEmployeeProfile(formData: FormData): Observable<{message: string}> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post<{message: string}>(`${this.baseUrl}/update-employee-profile`, formData, { headers });
  }

  getAllOrders(): Observable<OrderManageDto[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<OrderManageDto[]>(`${this.baseUrl}/get-all-orders`, {headers});
  }

  updateOrderStatus(orderId: string, status: string): Observable<any> {
    const params = new HttpParams().set('orderId', orderId).set('status', status);
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/update-order-status`, {}, { params ,headers });
  }

  cancelOrder(orderId: string, transactionId: string): Observable<any> {
    const params = new HttpParams().set('orderId', orderId).set('transactionId', transactionId);
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/cancel-order`, {}, { params, headers });
  }

  getMounthlyRevenue(): Observable<MonthlyRevenue[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<MonthlyRevenue[]>(`${this.baseUrl}/get-monthly-revenue`, {headers});
  }

  getOrderStatusDistribution(): Observable<OrderStatus[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<OrderStatus[]>(`${this.baseUrl}/get-order-status-distribution`, {headers});
  }

  getCategoryPerformance(): Observable<CategoryPerformance[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<CategoryPerformance[]>(`${this.baseUrl}/get-category-performance`, {headers});
  }

  getTopProducts(): Observable<TopProduct[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<TopProduct[]>(`${this.baseUrl}/get-top-products`, {headers});
  }

  getOrderChange(): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<any>(`${this.baseUrl}/get-orders-change`, {headers});
  }

  getAvgOrderValue(): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<any>(`${this.baseUrl}/get-avg-order-value`, {headers});
  }

  getTotalProducts(): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<any>(`${this.baseUrl}/get-total-products`, {headers});
  }

  getCustomersCount(): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<any>(`${this.baseUrl}/get-customers-count`, {headers});
  }

  getUpcomingMeetings(): Observable<MeetingDto[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<MeetingDto[]>(`${this.baseUrl}/get-upcoming-meetings`, {headers});
  }

  getUserNotifications(): Observable<UserNotificationDto[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<UserNotificationDto[]>(`${this.baseUrl}/get-user-notifications`, {headers});
  }

  markNotificationsAsRead(notificationIds: string[]): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/mark-notifications-as-read`,notificationIds , { headers });
  }

  addDailyActivity(activity: DailyActivityDto): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/create-daily-activity`, activity, { headers });
  }

  getDailyActivities(): Observable<DailyActivityDto[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<DailyActivityDto[]>(`${this.baseUrl}/get-daily-activities`, { headers }); 
  }

  updateDailyActivity(activity: UpdateActivityDto): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/update-daily-activity`, activity, { headers });
  }

  deleteDailyActivity(activityId: string): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.delete(`${this.baseUrl}/delete-daily-activity?activityId=${activityId}`, { headers });
  }

}
