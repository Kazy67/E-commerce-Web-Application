import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextarea } from 'primeng/inputtextarea';
import { RatingModule } from 'primeng/rating';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { CustomerServiceService } from '../../../myservices/customer/customer-service.service';
import { ActivatedRoute, Router } from '@angular/router';
import { InvoiceService } from '../../../shared/invoice.service';
import { OrderConfirmationData } from './order-confirmation.component';
// ✅ Define interfaces based on your DTOs
export interface OrderViewDto {
  orderId: string;
  orderDate: string;
  status: string;
  totalAmount: string;
  shippingAddress: string;
  orderItems: OrderItemsDto[];
}

export interface OrderItemsDto {
  productId: string;
  variantId?: string;
  productName: string;
  color?: string;
  size?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imagePath?: string;
  // Add review properties
  hasReview?: boolean;
  userRating?: number;
  userComment?: string;
}

export interface ProductReview {
  productId: string;
  customerId: string;
  rating: number;
  comment: string;
}

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    TagModule,
    DividerModule,
    SkeletonModule,
    ToastModule,
    DialogModule,
    InputTextarea,
    RatingModule,
    FormsModule
  ],
  template: `
    <p-toast></p-toast>
    
    <!-- Review Dialog -->
    <p-dialog 
      header="Rate & Review Product" 
      [(visible)]="showReviewDialog" 
      [modal]="true" 
      [style]="{width: '500px'}"
      [closable]="true">
      
      <div *ngIf="selectedItem" class="space-y-4">
        <!-- Product Info -->
        <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
          <img 
            [src]="selectedItem.imagePath" 
            [alt]="selectedItem.productName"
            class="w-16 h-16 object-cover rounded border"
            (error)="onImageError($event)">
          <div>
            <h4 class="font-semibold text-gray-900">{{ selectedItem.productName }}</h4>
            <div class="flex items-center gap-2 text-sm text-gray-600">
              <span *ngIf="selectedItem.color" class="flex items-center gap-1">Color: <div class="w-3 h-3 rounded-full border-2 border-violet-400" [ngStyle]="{ 'background-color': selectedItem.color }"></div></span>
              <span *ngIf="selectedItem.color && selectedItem.size"> • </span>
              <span *ngIf="selectedItem.size">Size: {{ selectedItem.size }}</span>
            </div>
          </div>
        </div>

        <!-- Rating Section -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
          <div class="flex items-center gap-3">
            <p-rating 
              [(ngModel)]="reviewForm.rating" 
              [cancel]="false"
              [stars]="5"
              styleClass="text-2xl">
            </p-rating>
            <span class="text-sm text-gray-600" *ngIf="reviewForm.rating > 0">
              {{ getRatingText(reviewForm.rating) }}
            </span>
          </div>
        </div>

        <!-- Comment Section -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Your Review (Optional)</label>
          <textarea 
            pInputTextarea 
            [(ngModel)]="reviewForm.comment"
            placeholder="Share your experience with this product..."
            rows="4"
            class="w-full"
            maxlength="500">
          </textarea>
          <div class="text-xs text-gray-500 mt-1">
            {{ reviewForm.comment?.length || 0 }}/500 characters
          </div>
        </div>

        <!-- Existing Review Display -->
        <div *ngIf="selectedItem.hasReview" class="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h5 class="font-medium text-blue-900 mb-2">Your Previous Review</h5>
          <div class="flex items-center gap-2 mb-2">
            <p-rating 
              [ngModel]="selectedItem.userRating" 
              [readonly]="true"
              [cancel]="false"
              [stars]="5">
            </p-rating>
            <span class="text-sm text-blue-800">{{ selectedItem.userRating }}/5</span>
          </div>
          <p class="text-blue-800 text-sm" *ngIf="selectedItem.userComment">
            "{{ selectedItem.userComment }}"
          </p>
        </div>
      </div>

      <ng-template pTemplate="footer">
        <div class="flex justify-end gap-2">
          <p-button 
            label="Cancel" 
            severity="secondary" 
            [outlined]="true"
            (onClick)="closeReviewDialog()">
          </p-button>
          <p-button 
            [label]="selectedItem?.hasReview ? 'Update Review' : 'Submit Review'"
            severity="success"
            [disabled]="reviewForm.rating === 0"
            (onClick)="submitReview()">
          </p-button>
        </div>
      </ng-template>
    </p-dialog>

    <div class="min-h-screen bg-gray-50 p-6">
      <div class="max-w-7xl mx-auto">
        <!-- Page Header -->
        <div class="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
              <p class="text-gray-600">Track and manage your orders</p>
            </div>
            <div class="text-right">
              <div class="text-2xl font-bold text-blue-600">{{ orders.length }}</div>
              <div class="text-sm text-gray-600">Total Orders</div>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div *ngIf="isLoading" class="space-y-4">
          <div *ngFor="let item of [1,2,3]" class="bg-white rounded-lg shadow-sm border p-6">
            <div class="flex items-center justify-between mb-4">
              <p-skeleton width="8rem" height="1.5rem"></p-skeleton>
              <p-skeleton width="4rem" height="2rem"></p-skeleton>
            </div>
            <p-skeleton width="100%" height="4rem"></p-skeleton>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="!isLoading && orders.length === 0" class="bg-white rounded-lg shadow-sm border p-12 text-center">
          <div class="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i class="pi pi-shopping-bag text-gray-400 text-3xl"></i>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">No Orders Yet</h3>
          <p class="text-gray-600 mb-6">You haven't placed any orders yet. Start shopping to see your orders here!</p>
          <button pButton label="Start Shopping" icon="pi pi-shopping-cart" (click)="goToDashboard()" severity="success" size="large"></button>
        </div>

        <!-- Orders List -->
        <div *ngIf="!isLoading && orders.length > 0" class="space-y-6">
          <div *ngFor="let order of orders; trackBy: trackByOrderId" class="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            
            <!-- Order Header -->
            <div class="p-6 border-b bg-gray-50 rounded-t-lg">
              <div class="flex flex-wrap items-center justify-between gap-4">
                <div class="flex flex-wrap items-center gap-4">
                  <div>
                    <div class="text-sm text-gray-600">Order ID</div>
                    <div class="font-semibold text-gray-900">#{{ order.orderId}}</div>
                  </div>
                  <div class="hidden md:block w-px h-8 bg-gray-300"></div>
                  <div>
                    <div class="text-sm text-gray-600">Order Date</div>
                    <div class="font-medium text-gray-900">{{ formatDate(order.orderDate) }}</div>
                  </div>
                  <div class="hidden md:block w-px h-8 bg-gray-300"></div>
                  <div>
                    <div class="text-sm text-gray-600">Total Amount</div>
                    <div class="font-bold text-green-600 text-lg">{{ order.totalAmount }} $</div>
                  </div>
                </div>
                
                <div class="flex items-center gap-3">
                  <p-tag 
                    [value]="order.status" 
                    [severity]="getStatusSeverity(order.status)"
                    [icon]="'pi ' + getStatusIcon(order.status)">
                  </p-tag>
                  <button 
                    pButton 
                    icon="pi pi-eye" 
                    label="Details" 
                    [outlined]="true"
                    size="small"
                    (click)="toggleOrderDetails(order.orderId)">
                  </button>
                </div>
              </div>
            </div>

            <!-- Order Items Preview -->
            <div class="p-6">
              <div class="flex items-center gap-4 mb-4">
                <h4 class="font-semibold text-gray-900">Items ({{ getTotalItems(order) }})</h4>
                <div class="flex -space-x-2">
                  <div *ngFor="let item of order.orderItems.slice(0, 3); let i = index" 
                       class="w-12 h-12 bg-gray-200 rounded-lg border-2 border-white shadow-sm overflow-hidden">
                    <img 
                      [src]="getProductImage()" 
                      [alt]="item.productName"
                      class="w-full h-full object-cover"
                      (error)="onImageError($event)">
                  </div>
                  <div *ngIf="order.orderItems.length > 3" 
                       class="w-12 h-12 bg-gray-300 rounded-lg border-2 border-white shadow-sm flex items-center justify-center">
                    <span class="text-xs font-semibold text-gray-600">+{{ order.orderItems.length - 3 }}</span>
                  </div>
                </div>
              </div>

              <!-- Expandable Order Details -->
              <div *ngIf="expandedOrders.has(order.orderId)" class="space-y-4">
                <p-divider></p-divider>
                
                <!-- Shipping Address -->
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h5 class="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                    <i class="pi pi-map-marker"></i>
                    Shipping Address
                  </h5>
                  <p class="text-blue-800 whitespace-pre-line">{{ order.shippingAddress }}</p>
                </div>

                <!-- Detailed Items List -->
                <div>
                  <h5 class="font-semibold text-gray-900 mb-3">Order Items</h5>
                  <div class="space-y-3">
                    <div *ngFor="let item of order.orderItems" 
                         class="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border">
                      <img 
                        [src]="item.imagePath" 
                        [alt]="item.productName"
                        class="w-16 h-16 object-cover rounded border"
                        (error)="onImageError($event)">
                      
                      <div class="flex-1">
                        <h6 class="font-semibold text-gray-900 mb-1">{{ item.productName }}</h6>
                        <div class="text-sm text-gray-600 mb-1">
                          <span *ngIf="item.color" class="inline-flex items-center gap-1">
                            <div>Color:</div>
                            <div class="w-3 h-3 rounded-full border" [ngStyle]="{ 'background-color': item.color }"></div>
                          </span>
                          <span *ngIf="item.color && item.size"> • </span>
                          <span *ngIf="item.size">Size: {{ item.size }}</span>
                        </div>
                        <div class="text-sm text-gray-600">Quantity: {{ item.quantity }}</div>
                      </div>

                      <!-- Rating & Review Section -->
                      <div class="flex flex-col items-center gap-2" *ngIf="order.status === 'Delivered'">
                      
                        
                        <!-- Review button -->
                        <button 
                          pButton 
                          [label]="item.hasReview ? 'Edit Review' : 'Write Review'"
                          [icon]="item.hasReview ? 'pi pi-pencil' : 'pi pi-star'"
                          size="small"
                          [outlined]="true"
                          severity="info"
                          (click)="openReviewDialog(item, order.orderId)">
                        </button>
                      </div>
                      
                      <div class="text-right">
                        <div class="font-semibold text-gray-900 text-lg">{{ item.totalPrice.toFixed(2) }} $</div>
                        <div class="text-sm text-gray-600">{{ item.unitPrice.toFixed(2) }} $ each</div>
                      </div>
                      
                    </div>
                  </div>
                </div>

                <!-- Order Actions -->
                <div class="flex flex-wrap gap-3 pt-4">
                  <button pButton *ngIf="order.status === 'Shipped'" label="Track Order" icon="pi pi-truck" [outlined]="true" size="small"></button>
                  <button pButton *ngIf="order.status !== 'Cancelled'" label="Download Invoice" icon="pi pi-download" [outlined]="true" size="small" (click)="downloadInvoice(order.orderId)"></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .order-card {
        transition: all 0.2s ease-in-out;
      }

      .order-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
      }

      .status-badge {
        font-weight: 600;
        padding: 0.5rem 1rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      @media (max-width: 768px) {
        .order-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 1rem;
        }
      }

      /* Custom rating styles */
      :host ::ng-deep .p-rating .p-rating-icon {
        color: #fbbf24;
        font-size: 1.25rem;
      }

      :host ::ng-deep .p-rating .p-rating-icon.p-rating-icon-active {
        color: #f59e0b;
      }

      /* Dialog customizations */
      :host ::ng-deep .p-dialog-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border-radius: 8px 8px 0 0;
      }

      :host ::ng-deep .p-dialog-header .p-dialog-title {
        color: white;
        font-weight: 600;
      }

      :host ::ng-deep .p-dialog-header .p-dialog-header-close {
        color: white;
      }
    `
  ],
  providers: [MessageService]
})
export class MyOrdersComponent implements OnInit {
  orders: OrderViewDto[] = [];
  isLoading: boolean = true;
  expandedOrders: Set<string> = new Set();
  customerId: string = ''; 

  orderConfirmDto: OrderConfirmationData = {
    orderId: '',
    transactionId: '',
    estimatedDelivery: '',
    orderItems: []
  };

  // Review dialog properties
  showReviewDialog: boolean = false;
  selectedItem: OrderItemsDto | null = null;
  selectedOrderId: string = '';
  reviewForm = {
    rating: 0,
    comment: ''
  };

  constructor(
    private customerService: CustomerServiceService,
    private messageService: MessageService,
    private route: ActivatedRoute,
    private router: Router,
    private invoiceService: InvoiceService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
    this.route.queryParams.subscribe(params => {
      this.customerId = params['customerId'] || '';
    });
  }

  loadOrders() {
    this.isLoading = true;
    this.customerService.getMyOrders().subscribe({
      next: (res: OrderViewDto[]) => {
        console.log('✅ Orders loaded successfully:', res);
        this.isLoading = false;
        this.orders = res.map(order => ({
          ...order,
          orderItems: order.orderItems.map(item => ({
            ...item,
            imagePath: item.imagePath ? `https://localhost:7087${item.imagePath}` : 'assets/images/default-product.png',
            // TODO: Load existing reviews from API
            hasReview: Math.random() > 0.7, // Simulate some items having reviews
            userRating: Math.floor(Math.random() * 5) + 1,
            userComment: Math.random() > 0.5 ? 'Great product! Highly recommend.' : ''
          }))
        }));
      },
      error: (error) => {
        console.error('❌ Error loading orders:', error);
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load orders. Please try again.'
        });
      }
    });
  }

  // ✅ Review Dialog Methods
  openReviewDialog(item: OrderItemsDto, orderId: string) {
    this.selectedItem = item;
    this.selectedOrderId = orderId;
    
    // Pre-fill form if editing existing review
    this.reviewForm = {
      rating: item.hasReview ? (item.userRating || 0) : 0,
      comment: item.hasReview ? (item.userComment || '') : ''
    };
    
    this.showReviewDialog = true;
  }

  closeReviewDialog() {
    this.showReviewDialog = false;
    this.selectedItem = null;
    this.selectedOrderId = '';
    this.reviewForm = { rating: 0, comment: '' };
  }

  submitReview() {
    if (!this.selectedItem || this.reviewForm.rating === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Invalid Rating',
        detail: 'Please provide a rating between 1-5 stars.'
      });
      return;
    }

    const reviewData: ProductReview = {
      productId: this.selectedItem.productId,
      customerId: this.customerId,
      rating: this.reviewForm.rating,
      comment: this.reviewForm.comment.trim()
    };

    this.customerService.addProductReview(reviewData).subscribe({
      next: (res) => {
        console.log('✅ Review submitted successfully:', res);
        this.messageService.add({
          severity: 'success',
          summary: 'Review Submitted',
          detail: 'Thank you for your feedback!'
        });
        this.closeReviewDialog();

        // Update the selected item with new review data
        if (this.selectedItem) {
          this.selectedItem.hasReview = true;
          this.selectedItem.userRating = reviewData.rating;
          this.selectedItem.userComment = reviewData.comment;
        }
      },
      error: (error) => {
        console.error('❌ Error submitting review:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Submission Failed',
          detail: 'Failed to submit your review. Please try again later.'
        });
      }
    });
  }

  getRatingText(rating: number): string {
    const ratingTexts = {
      1: 'Poor',
      2: 'Fair',
      3: 'Good',
      4: 'Very Good',
      5: 'Excellent'
    };
    return ratingTexts[rating as keyof typeof ratingTexts] || '';
  }

  // ✅ Utility Methods
  trackByOrderId(index: number, order: OrderViewDto): string {
    return order.orderId;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger'  {
    const normalized = status.trim().toLowerCase();
    const statusMap: { [key: string]: 'success' | 'info' | 'warn' | 'danger' } = {
      'delivered': 'success',
      'shipped': 'info',
      'processing': 'warn',
      'cancelled': 'danger',
    };
    return statusMap[normalized] || 'info';
  }

  getStatusIcon(status: string): string {
    const iconMap: { [key: string]: string } = {
      'Delivered': 'pi-check-circle',
      'Shipped': 'pi-truck',
      'Processing': 'pi-cog',
      'Cancelled': 'pi-times-circle',
    };
    return iconMap[status];
  }

  getTotalItems(order: OrderViewDto): number {
    return order.orderItems.reduce((total, item) => total + item.quantity, 0);
  }

  getProductImage(): string {
    return `/assets/images/checklist.png`;
  }
  goToDashboard() {
    this.router.navigateByUrl('/customer-dashboard');
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/default-product.png';
  }

  toggleOrderDetails(orderId: string): void {
    if (this.expandedOrders.has(orderId)) {
      this.expandedOrders.delete(orderId);
    } else {
      this.expandedOrders.add(orderId);
    }
  }

  canCancel(status: string): boolean {
    return ['Pending', 'Processing'].includes(status);
  }

  reorderItems(order: OrderViewDto): void {
    // Implementation for reordering items
    this.messageService.add({
      severity: 'info',
      summary: 'Reorder',
      detail: 'Adding items to cart...'
    });
    console.log('Reordering items:', order.orderItems);
  }

  downloadInvoice(orderId: string) {
    this.invoiceService.downloadInvoice(orderId);
    this.messageService.add({
      severity: 'info',
      summary: 'Download Invoice',
      detail: `Downloading invoice for order ID: ${orderId}`
    });
  }
}
