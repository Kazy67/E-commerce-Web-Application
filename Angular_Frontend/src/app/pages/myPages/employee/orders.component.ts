import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule } from 'primeng/card';
import { CalendarModule } from 'primeng/calendar';
import { DialogModule } from 'primeng/dialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { EmployeeService } from '../../../myservices/employee/employee.service';

export interface OrderManageDto {
    orderId: string;
    customerId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    profileImagePath?: string;
    orderDate: string;
    status: string;
    totalAmount: number;
    shippingAddress: string;
    transactionId: string;
    orderItems: OrderItemDto[];
}

export interface OrderItemDto {
    orderItemId: string;
    orderId: string;
    productId: string;
    variantId?: string;
    productName: string;
    color?: string;
    size?: string;
    quantity: number;
    unitPrice: string;
    totalPrice: string;
    imagePath?: string;
}

enum OrderStatus {
    Processing = 'Processing',
    Shipped = 'Shipped',
    Delivered = 'Delivered',
    Cancelled = 'Cancelled'
}

@Component({
    selector: 'app-orders',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, InputTextModule, DropdownModule, ToastModule, ConfirmDialogModule, CardModule, CalendarModule, DialogModule],
    template: `
        <p-toast></p-toast>
        <p-confirmDialog></p-confirmDialog>

        <!-- Shipping Animation Overlay -->
        <div *ngIf="showShippingAnimation" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div class="bg-white rounded-lg p-8 text-center">
                <div class="shipping-animation mb-4">
                    <div class="shipping-truck"><img src="assets/images/car.png" class="w-7 h-7"></div>
                    <div class="shipping-path"></div>
                </div>
                <h3 class="text-lg font-semibold text-gray-800 mb-2">Order Shipped!</h3>
                <p class="text-gray-600">Package is on its way to the customer</p>
            </div>
        </div>

        <!-- Delivery Animation Overlay -->
        <div *ngIf="showDeliveryAnimation" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div class="bg-white rounded-lg p-8 text-center">
                <div class="delivery-animation mb-4">
                    <div class="delivery-box">📦</div>
                    <div class="delivery-checkmark">✅</div>
                </div>
                <h3 class="text-lg font-semibold text-green-800 mb-2">Order Delivered!</h3>
                <p class="text-gray-600">Package has been successfully delivered</p>
            </div>
        </div>

        <!-- Cancel Order Dialog -->
        <p-dialog header="Cancel Order" [(visible)]="showCancelDialog" [modal]="true" [style]="{ width: '500px' }" [closable]="true">
            <div class="space-y-4">
                <div class="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <i class="pi pi-exclamation-triangle text-red-500 text-2xl"></i>
                    <div>
                        <h4 class="font-semibold text-red-800">Cancel Order Confirmation</h4>
                        <p class="text-sm text-red-600">This action cannot be undone</p>
                    </div>
                </div>

                <div *ngIf="selectedOrder" class="space-y-3">
                    <div class="flex justify-between">
                        <span class="text-gray-600">Order ID:</span>
                        <span class="font-mono font-medium">{{ selectedOrder.orderId }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Customer:</span>
                        <span class="font-medium">{{ selectedOrder.customerName }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Order Amount:</span>
                        <span class="font-bold text-green-600">\${{ selectedOrder.totalAmount.toFixed(2) }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Transaction ID:</span>
                        <span class="font-mono text-sm">{{ selectedOrder.transactionId }}</span>
                    </div>
                </div>

                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h5 class="font-medium text-yellow-800 mb-2">Refund Information</h5>
                    <p class="text-sm text-yellow-700">
                        Are you sure you want to cancel this order and process a refund of
                        <strong>\${{ selectedOrder?.totalAmount.toFixed(2) }}</strong> to the customer's original payment method?
                    </p>
                    <p class="text-xs text-yellow-600 mt-2">
                        Transaction ID: <span class="font-mono">{{ selectedOrder?.transactionId }}</span>
                    </p>
                </div>
            </div>

            <ng-template pTemplate="footer">
                <div class="flex gap-2">
                    <p-button label="Cancel Order & Refund" icon="pi pi-check" (onClick)="confirmCancelOrder()" severity="danger" [loading]="isProcessingCancel"> </p-button>
                    <p-button label="Keep Order" icon="pi pi-times" (onClick)="showCancelDialog = false" severity="secondary" [outlined]="true" [disabled]="isProcessingCancel"> </p-button>
                </div>
            </ng-template>
        </p-dialog>

        <div class="min-h-screen bg-gray-50 p-6">
            <div class="max-w-full mx-auto">
                <!-- Header -->
                <div class="flex justify-between items-center mb-8">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-900 mb-2">
                            <img src="assets/images/logistic.png" class="w-10 h-10 inline-block mr-3" />
                            Orders Management
                        </h1>
                        <p class="text-gray-600">Track and manage customer orders</p>
                    </div>
                    <div class="flex gap-3">
                        <p-button label="Export Orders" icon="pi pi-download" (onClick)="exportOrders()" severity="secondary" [outlined]="true"> </p-button>
                        <p-button label="Refresh" icon="pi pi-refresh" (onClick)="loadOrders()" severity="success"> </p-button>
                    </div>
                </div>

                <!-- Filters and Search -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                    <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <!-- Search Input -->
                        <div class="relative">
                            <input
                                type="text"
                                pInputText
                                [(ngModel)]="searchText"
                                placeholder="Search orders, customers..."
                                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                (input)="onSearch()"
                            />
                            <i class="pi pi-search absolute -ml-7 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                        </div>

                        <!-- Status Filter -->
                        <p-dropdown [(ngModel)]="selectedStatus" [options]="statusOptions" placeholder="All Statuses" optionLabel="label" optionValue="value" [showClear]="true" (onChange)="onFilter()" styleClass="w-full"> </p-dropdown>

                        <!-- Date From -->
                        <p-calendar [(ngModel)]="dateFrom" placeholder="From Date" [showIcon]="true" [iconDisplay]="'input'" (onSelect)="onFilter()" styleClass="w-full"> </p-calendar>

                        <!-- Date To -->
                        <p-calendar [(ngModel)]="dateTo" placeholder="To Date" [showIcon]="true" [iconDisplay]="'input'" (onSelect)="onFilter()" styleClass="w-full"> </p-calendar>

                        <!-- Clear Filters -->
                        <p-button label="Clear Filters" icon="pi pi-times" (onClick)="clearFilters()" severity="secondary" [outlined]="true"> </p-button>
                    </div>

                    <!-- Stats Row -->
                    <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4 pt-4 border-t border-gray-200">
                        <div class="text-center">
                            <div class="text-2xl font-bold text-blue-600">{{ getOrderCountByStatus('Processing') }}</div>
                            <div class="text-sm text-gray-600">Processing</div>
                        </div>
                        <div class="text-center">
                            <div class="text-2xl font-bold text-orange-600">{{ getOrderCountByStatus('Shipped') }}</div>
                            <div class="text-sm text-gray-600">Shipped</div>
                        </div>
                        <div class="text-center">
                            <div class="text-2xl font-bold text-green-600">{{ getOrderCountByStatus('Delivered') }}</div>
                            <div class="text-sm text-gray-600">Delivered</div>
                        </div>
                        <div class="text-center">
                            <div class="text-2xl font-bold text-red-600">{{ getOrderCountByStatus('Cancelled') }}</div>
                            <div class="text-sm text-gray-600">Cancelled</div>
                        </div>
                        <div class="text-center">
                            <div class="text-2xl font-bold text-slate-500">{{ getOrderCountByStatus('NotPaid') }}</div>
                            <div class="text-sm text-gray-600">NotPaid</div>
                        </div>
                    </div>
                </div>

                <!-- Loading State -->
                <div *ngIf="isLoading" class="flex justify-center items-center py-20">
                    <div class="text-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p class="text-gray-600">Loading orders...</p>
                    </div>
                </div>

                <!-- Orders Table -->
                <div *ngIf="!isLoading" class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <p-table
                        [value]="filteredOrders"
                        [paginator]="true"
                        [rows]="10"
                        [rowsPerPageOptions]="[10, 25, 50]"
                        [showCurrentPageReport]="true"
                        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} orders"
                        [tableStyle]="{ 'min-width': '80rem' }"
                        styleClass="p-datatable-striped"
                        [sortField]="'orderDate'"
                        [sortOrder]="-1"
                    >
                        <ng-template pTemplate="header">
                            <tr>
                                <th style="width: 3rem">#</th>
                                <th>Customer</th>
                                <th pSortableColumn="orderId">Order ID <p-sortIcon field="orderId"></p-sortIcon></th>
                                <th pSortableColumn="orderDate">Order Date <p-sortIcon field="orderDate"></p-sortIcon></th>
                                <th>Items</th>
                                <th pSortableColumn="totalAmount">Total <p-sortIcon field="totalAmount"></p-sortIcon></th>
                                <th pSortableColumn="status">Status <p-sortIcon field="status"></p-sortIcon></th>
                                <th>Shipping Address</th>
                                <th>Transaction ID</th>
                                <th style="width: 8rem">Actions</th>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="body" let-order let-rowIndex="rowIndex">
                            <tr>
                                <!-- Row Number -->
                                <td>{{ rowIndex + 1 }}</td>

                                <!-- Customer Info -->
                                <td>
                                    <div class="flex items-center gap-3">
                                        <img [src]="getProfileImageUrl(order.profileImagePath)" [alt]="order.customerName" class="w-10 h-10 object-cover rounded-full border border-gray-200" (error)="onImageError($event)" />
                                        <div>
                                            <div class="font-medium text-gray-900">{{ order.customerName }}</div>
                                            <div class="text-sm text-gray-500">{{ order.customerEmail }}</div>
                                            <div *ngIf="order.customerPhone" class="text-xs text-gray-400">{{ order.customerPhone }}</div>
                                        </div>
                                    </div>
                                </td>

                                <!-- Order ID -->
                                <td>
                                    <span class="font-mono text-sm bg-gray-100 px-2 py-1 rounded cursor-pointer hover:bg-gray-200 transition-colors" (click)="copyToClipboard(order.orderId)" [title]="'Click to copy: ' + order.orderId">
                                        {{ order.orderId.substring(0, 8) }}...
                                    </span>
                                </td>

                                <!-- Order Date -->
                                <td>
                                    <div class="text-sm">
                                        <div class="font-medium">{{ formatDate(order.orderDate) }}</div>
                                        <div class="text-gray-500">{{ formatTime(order.orderDate) }}</div>
                                    </div>
                                </td>

                                <!-- Order Items -->
                                <td>
                                    <div class="max-w-xs">
                                        <div class="text-sm font-medium mb-1">{{ order.orderItems.length }} item(s)</div>
                                        <div class="text-xs text-gray-500 space-y-1">
                                            <div *ngFor="let item of order.orderItems.slice(0, 2)" class="flex items-center gap-2">
                                                <img [src]="getProductImageUrl(item.imagePath)" class="w-6 h-6 object-cover rounded" (error)="onImageError($event)" />
                                                <span class="truncate">{{ item.productName }}</span>
                                                <span class="text-gray-400">({{ item.quantity }})</span>
                                            </div>
                                            <div *ngIf="order.orderItems.length > 2" class="text-gray-400">+{{ order.orderItems.length - 2 }} more...</div>
                                        </div>
                                    </div>
                                </td>

                                <!-- Total Amount -->
                                <td>
                                    <div [ngClass]="{'text-red-500 line-through': order.status == 'NotPaid'}" class="text-lg font-bold  text-green-600">\${{ order.totalAmount.toFixed(2) }}</div>
                                </td>

                                <!-- Status -->
                                <td>
                                    <p-tag [value]="order.status" [severity]="getStatusSeverity(order.status)" [rounded]="true"> </p-tag>
                                </td>

                                <!-- Shipping Address -->
                                <td>
                                    <div class="text-sm text-gray-600 max-w-xs">
                                        <span [title]="order.shippingAddress" class="line-clamp-2">
                                            {{ order.shippingAddress }}
                                        </span>
                                    </div>
                                </td>

                                <!-- Transaction ID -->
                                <td>
                                    <span
                                        class="font-mono text-xs bg-blue-50 text-blue-800 px-2 py-1 rounded cursor-pointer hover:bg-blue-100 transition-colors"
                                        (click)="copyToClipboard(order.transactionId)"
                                        [title]="'Click to copy: ' + order.transactionId"
                                    >
                                        {{ order.transactionId.substring(0, 8) }}...
                                    </span>
                                    <span *ngIf="!order.transactionId" class="text-xs text-gray-400 italic"> No transaction ID </span>
                                </td>

                                <!-- Actions -->
                                <td>
                                    <div class="flex gap-1">
                                        <!-- Process to Shipped -->
                                        <p-button
                                            *ngIf="order.status === 'Processing'"
                                            icon="pi pi-send"
                                            (onClick)="updateOrderStatus(order, 'Shipped')"
                                            size="small"
                                            severity="info"
                                            [outlined]="true"
                                            pTooltip="Mark as Shipped"
                                            [disabled]="updatingOrders[order.orderId]"
                                        >
                                        </p-button>

                                        <!-- Ship to Delivered -->
                                        <p-button
                                            *ngIf="order.status === 'Shipped'"
                                            icon="pi pi-home"
                                            (onClick)="updateOrderStatus(order, 'Delivered')"
                                            size="small"
                                            severity="success"
                                            [outlined]="true"
                                            pTooltip="Mark as Delivered"
                                            [disabled]="updatingOrders[order.orderId]"
                                        >
                                        </p-button>

                                        <!-- Cancel Order (only if not delivered) -->
                                        <p-button
                                            *ngIf="order.status !== 'Delivered' && order.status !== 'Cancelled' && order.status !== 'NotPaid'"
                                            icon="pi pi-times"
                                            (onClick)="openCancelDialog(order)"
                                            size="small"
                                            severity="danger"
                                            [outlined]="true"
                                            pTooltip="Cancel Order"
                                            [disabled]="updatingOrders[order.orderId]"
                                        >
                                        </p-button>

                                        <div *ngIf="order.status == 'Delivered'">
                                          <img src="assets/images/check.png" class="w-4 h-4">
                                        </div>

                                        <div *ngIf="order.status == 'Cancelled'">
                                          <img src="assets/images/refunded.png" class="w-4 h-4">
                                        </div>

                                        <div *ngIf="order.status == 'NotPaid'">
                                          <img src="assets/images/not-paid.png" class="w-4 h-4">
                                        </div>

                                        <!-- Loading indicator -->
                                        <div *ngIf="updatingOrders[order.orderId]" class="flex items-center">
                                            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="emptymessage">
                            <tr>
                                <td colspan="10" class="text-center py-12">
                                    <div class="flex flex-col items-center">
                                        <i class="pi pi-shopping-cart text-6xl text-gray-300 mb-4"></i>
                                        <h3 class="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                                        <p class="text-gray-500">
                                            {{ searchText ? 'No orders match your search criteria.' : 'No orders have been placed yet.' }}
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-datatable {
                border: none;
            }

            :host ::ng-deep .p-datatable .p-datatable-thead > tr > th {
                background: #f9fafb;
                border: none;
                border-bottom: 2px solid #e5e7eb;
                color: #374151;
                font-weight: 600;
                font-size: 0.875rem;
                padding: 1rem 0.75rem;
                white-space: nowrap;
            }

            :host ::ng-deep .p-datatable .p-datatable-tbody > tr > td {
                border: none;
                border-bottom: 1px solid #f3f4f6;
                padding: 0.75rem;
                vertical-align: middle;
            }

            :host ::ng-deep .p-datatable .p-datatable-tbody > tr:hover {
                background: #f9fafb;
            }

            :host ::ng-deep .p-datatable .p-datatable-tbody > tr:nth-child(even) {
                background: #fafafa;
            }

            :host ::ng-deep .p-paginator {
                border: none;
                border-top: 1px solid #e5e7eb;
                background: #f9fafb;
                padding: 1rem;
            }

            .line-clamp-2 {
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .animate-spin {
                animation: spin 1s linear infinite;
            }

            @keyframes spin {
                from {
                    transform: rotate(0deg);
                }
                to {
                    transform: rotate(360deg);
                }
            }

            /* Shipping Animation */
            .shipping-animation {
                position: relative;
                width: 200px;
                height: 80px;
                margin: 0 auto;
            }

            .shipping-truck {
                font-size: 3rem;
                position: absolute;
                left: 0;
                top: 50%;
                transform: translateY(-50%);
                animation: truckMove 2s ease-in-out;
            }

            .shipping-path {
                position: absolute;
                bottom: 20px;
                left: 0;
                right: 0;
                height: 2px;
                background: #e5e7eb;
                border-radius: 1px;
            }

            .shipping-path::after {
                content: '';
                position: absolute;
                left: 0;
                top: 0;
                height: 100%;
                background: #3b82f6;
                border-radius: 1px;
                animation: pathProgress 2s ease-in-out;
            }

            @keyframes truckMove {
                0% {
                    left: 0;
                }
                100% {
                    left: calc(100% - 3rem);
                }
            }

            @keyframes pathProgress {
                0% {
                    width: 0;
                }
                100% {
                    width: 100%;
                }
            }

            /* Delivery Animation */
            .delivery-animation {
                position: relative;
                width: 150px;
                height: 80px;
                margin: 0 auto;
            }

            .delivery-box {
                font-size: 3rem;
                position: absolute;
                left: 50%;
                top: 0;
                transform: translateX(-50%);
                animation: boxDrop 1s ease-in;
            }

            .delivery-checkmark {
                font-size: 2rem;
                position: absolute;
                left: 50%;
                bottom: 0;
                transform: translateX(-50%);
                opacity: 0;
                animation: checkmarkAppear 1s ease-in 1s both;
            }

            @keyframes boxDrop {
                0% {
                    top: -20px;
                    transform: translateX(-50%) rotate(-10deg);
                }
                70% {
                    top: 40px;
                    transform: translateX(-50%) rotate(0deg);
                }
                80% {
                    top: 35px;
                }
                100% {
                    top: 40px;
                    transform: translateX(-50%) rotate(0deg);
                }
            }

            @keyframes checkmarkAppear {
                0% {
                    opacity: 0;
                    transform: translateX(-50%) scale(0);
                }
                100% {
                    opacity: 1;
                    transform: translateX(-50%) scale(1);
                }
            }
        `
    ],
    providers: [MessageService, ConfirmationService]
})
export class OrdersComponent implements OnInit {
    orders: OrderManageDto[] = [];
    filteredOrders: OrderManageDto[] = [];

    // Filter properties
    searchText: string = '';
    selectedStatus: string = '';
    dateFrom: Date | null = null;
    dateTo: Date | null = null;

    // Loading states
    isLoading: boolean = false;
    updatingOrders: { [orderId: string]: boolean } = {};
    isProcessingCancel: boolean = false;

    // Animation states
    showShippingAnimation: boolean = false;
    showDeliveryAnimation: boolean = false;

    // Dialog states
    showCancelDialog: boolean = false;
    selectedOrder: OrderManageDto | null = null;

    // Filter options
    statusOptions = [
        { label: 'Processing', value: 'Processing' },
        { label: 'Shipped', value: 'Shipped' },
        { label: 'Delivered', value: 'Delivered' },
        { label: 'Cancelled', value: 'Cancelled' },
        { label: 'Not Paid', value: 'NotPaid' }
    ];

    constructor(
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private employeeService: EmployeeService
    ) {}

    ngOnInit() {
        this.loadOrders();
    }

    loadOrders() {
        this.isLoading = true;
        this.employeeService.getAllOrders().subscribe({
            next: (res) => {
                this.orders = res;
                this.applyFilters();
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading orders:', err);
                this.isLoading = false;
            }
        });
    }

    onSearch() {
        this.applyFilters();
    }

    onFilter() {
        this.applyFilters();
    }

    applyFilters() {
        let filtered = [...this.orders];
        console.log('Filtered here : ', filtered);
        // Search filter
        if (this.searchText.trim()) {
            const search = this.searchText.toLowerCase();
            filtered = filtered.filter(order => order.orderId.toLowerCase().includes(search) || 
            order.customerName.toLowerCase().includes(search) ||
            order.customerEmail.toLowerCase().includes(search) ||
            order.orderItems.some(item => item.productName.toLowerCase().includes(search))
          );
        }

        // Status filter
        if (this.selectedStatus) {
            filtered = filtered.filter((order) => order.status === this.selectedStatus);
        }

        // Date range filter
        if (this.dateFrom) {
            filtered = filtered.filter((order) => new Date(order.orderDate) >= this.dateFrom!);
        }
        if (this.dateTo) {
            const endDate = new Date(this.dateTo);
            endDate.setHours(23, 59, 59, 999);
            filtered = filtered.filter((order) => new Date(order.orderDate) <= endDate);
        }

        this.filteredOrders = filtered;
    }

    clearFilters() {
        this.searchText = '';
        this.selectedStatus = '';
        this.dateFrom = null;
        this.dateTo = null;
        this.applyFilters();
    }

    updateOrderStatus(order: OrderManageDto, newStatus: string) {
        this.updatingOrders[order.orderId] = true;

        // Show appropriate animation
        if (newStatus === 'Shipped') {
            this.showShippingAnimation = true;
            setTimeout(() => (this.showShippingAnimation = false), 3000);
        } else if (newStatus === 'Delivered') {
            this.showDeliveryAnimation = true;
            setTimeout(() => (this.showDeliveryAnimation = false), 3000);
        }

        this.employeeService.updateOrderStatus(order.orderId, newStatus).subscribe({
          next: (res) => {
            order.status = newStatus;
            this.messageService.add({
              severity: 'success',
              summary: 'Status Updated',
              detail: `Order ${order.orderId.substring(0, 8)}... marked as ${newStatus}`
            });
            this.updatingOrders[order.orderId] = false;
          },
          error: (err) => {
            console.error('Error updating order status:', err);
            this.messageService.add({
              severity: 'error',
              summary: 'Update Failed',
              detail: 'Failed to update order status'
            });
            this.updatingOrders[order.orderId] = false;
          }
        });
    }

    openCancelDialog(order: OrderManageDto) {
        this.selectedOrder = order;
        this.showCancelDialog = true;
    }

    confirmCancelOrder() {
        if (!this.selectedOrder) return;

        this.isProcessingCancel = true;

        this.employeeService.cancelOrder(this.selectedOrder.orderId, this.selectedOrder.transactionId).subscribe({
            next: (res) => {
                this.selectedOrder!.status = 'Cancelled';
                this.messageService.add({
                    severity: 'success',
                    summary: 'Order Cancelled',
                    detail: `Order cancelled and refund of $${this.selectedOrder!.totalAmount.toFixed(2)} initiated`
                });
                this.showCancelDialog = false;
                this.isProcessingCancel = false;
                this.applyFilters();
            },
            error: (err) => {
                console.error('Error cancelling order:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Cancellation Failed',
                    detail: 'Failed to cancel order'
                });
                this.isProcessingCancel = false;
            }
        });

    }

    exportOrders() {
        this.messageService.add({
            severity: 'info',
            summary: 'Export',
            detail: 'Export functionality will be implemented'
        });
    }

    // Utility methods
    getOrderCountByStatus(status: string): number {
        return this.orders.filter((order) => order.status === status).length;
    }

    getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
        switch (status) {
            case 'Processing':
                return 'info';
            case 'Shipped':
                return 'warn';
            case 'Delivered':
                return 'success';
            case 'Cancelled':
                return 'danger';
            case 'NotPaid':
                return 'secondary';
            default:
                return 'info';
        }
    }

    getProfileImageUrl(imagePath?: string): string {
        if (!imagePath) return 'assets/images/customer.png';
        if (imagePath.startsWith('http')) return imagePath;
        return `https://localhost:7087${imagePath}`;
    }

    getProductImageUrl(imagePath?: string): string {
        if (!imagePath) return 'assets/images/product.png';
        if (imagePath.startsWith('http')) return imagePath;
        return `https://localhost:7087${imagePath}`;
    }

    onImageError(event: any) {
        event.target.src = 'assets/images/placeholder.png';
    }

    copyToClipboard(text: string) {
        navigator.clipboard.writeText(text).then(() => {
            this.messageService.add({
                severity: 'success',
                summary: 'Copied',
                detail: 'ID copied to clipboard'
            });
        });
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatTime(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}
