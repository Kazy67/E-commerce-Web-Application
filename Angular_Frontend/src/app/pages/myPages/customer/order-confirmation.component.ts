import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { StepsModule } from 'primeng/steps';
import { MenuItem } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { CustomerServiceService } from '../../../myservices/customer/customer-service.service';
import { UserInfo } from '../../../layout/component/app.topbar';
import { InputOtp } from 'primeng/inputotp';
import jsPDF from 'jspdf';
import { InvoiceService } from '../../../shared/invoice.service';

export interface OrderConfirmationData {
    orderId: string;
    transactionId: string;
    estimatedDelivery: string;
    orderItems: OrderItemsDto[];
}

interface OrderItemsDto {
    productId: string;
    variantId?: string;
    productName: string;
    color?: string;
    size?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    imagePath?: string;
}

@Component({
    selector: 'app-order-confirmation',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, ToastModule, ProgressSpinnerModule, StepsModule, CardModule, DividerModule, InputOtp],
    template: `
        <p-toast></p-toast>

        <div class="min-h-screen bg-gray-50">
            <!-- Header -->
            <div class="bg-white shadow-sm border-b">
                <div class="max-w-7xl mx-auto px-4 py-4">
                    <div class="flex items-center justify-between">
                        <h1 class="text-2xl font-bold text-gray-900">Order Confirmation</h1>
                        <div class="flex items-center gap-2 text-sm text-gray-600">
                            <i class="pi pi-shield text-green-600"></i>
                            <span>Secure Transaction</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Progress Steps -->
            <div class="bg-white border-b">
                <div class="max-w-7xl mx-auto px-4 py-3">
                    <p-steps [model]="steps" [activeIndex]="activeIndex" [readonly]="true"></p-steps>
                </div>
            </div>

            <div class="max-w-4xl mx-auto px-4 py-8">
                <!-- OTP Verification Section -->
                <div *ngIf="!isVerified" class="bg-white rounded-lg shadow-lg border p-8 mb-6">
                    <div class="text-center mb-6">
                        <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="pi pi-mobile text-blue-600 text-2xl"></i>
                        </div>
                        <h2 class="text-2xl font-bold text-gray-900 mb-2">Verify Your Phone Number</h2>
                        <p class="text-gray-600">
                            We've sent a 6-digit verification code to
                            <span class="font-semibold">{{ getMaskedPhoneNumber() }}</span>
                        </p>
                    </div>

                    <div class="max-w-md mx-auto">
                        <div class="card flex justify-center">
                            <p-inputotp [(ngModel)]="otpDigits" [integerOnly]="true" [length]="6" />
                        </div>

                        <!-- Timer -->
                        <div class="text-center mb-6">
                            <div *ngIf="timeLeft > 0" class="text-gray-600">
                                Code expires in: <span class="font-semibold text-red-600">{{ formatTime(timeLeft) }}</span>
                            </div>
                            <div *ngIf="timeLeft === 0" class="text-red-600">Verification code has expired</div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="space-y-3">
                            <button pButton label="Verify Code" icon="pi pi-check" [disabled]="timeLeft === 0" (click)="verifyOtp()" class="w-full p-button-lg" severity="success"></button>

                            <button pButton label="Resend Code" icon="pi pi-refresh" [loading]="isResending" [disabled]="timeLeft > 0 || isResending" (click)="resendOtp()" class="w-full p-button-outlined p-button-lg"></button>
                        </div>

                        <!-- Error Message -->
                    </div>
                </div>

                <!-- Order Confirmation Success -->
                <div *ngIf="isVerified" class="space-y-6">
                    <!-- Success Header with Celebration -->
                    <div class="bg-white rounded-lg shadow-lg border p-8 text-center">
                        <div class="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <div class="text-4xl">🎉</div>
                        </div>
                        <h2 class="text-3xl font-bold text-gray-900 mb-3">Thank you, {{ userInfo?.userName || 'Valued Customer' }}!</h2>
                        <p class="text-xl text-gray-600 mb-6">Your order has been placed successfully.</p>

                        <!-- Order & Transaction IDs -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                                <div class="text-sm text-green-700 mb-1">Order ID</div>
                                <div class="text-lg font-bold text-green-800">#{{ orderData?.orderId }}</div>
                            </div>
                            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <div class="text-sm text-blue-700 mb-1">Transaction ID</div>
                                <div class="text-lg font-bold text-blue-800">{{ orderData?.transactionId }}</div>
                            </div>
                        </div>

                        <!-- Delivery Info -->
                        <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                            <div class="flex items-center justify-center gap-2 mb-2">
                                <i class="pi pi-truck text-yellow-600"></i>
                                <span class="font-semibold text-yellow-800">Estimated Delivery</span>
                            </div>
                            <div class="text-lg font-bold text-yellow-900">{{ orderData?.estimatedDelivery }}</div>
                        </div>
                    </div>

                    <!-- Shipping Address -->
                    <div class="bg-white rounded-lg shadow-lg border p-6">
                        <h3 class="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <i class="pi pi-map-marker text-blue-600"></i>
                            Shipping Address
                        </h3>
                        <div class="bg-gray-50 rounded-lg p-4">
                            <pre class="text-gray-800 font-medium whitespace-pre-line">{{ getFormattedAddress() }}</pre>
                        </div>
                    </div>

                    <!-- Order Summary -->
                    <div class="bg-white rounded-lg shadow-lg border p-6">
                        <h3 class="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">🧾 Order Summary</h3>

                        <!-- Order Items -->
                        <div class="space-y-4 mb-6">
                            <div *ngFor="let item of orderData?.orderItems" class="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border">
                                <img [src]="item.imagePath || 'assets/images/default-product.png'" [alt]="item.productName" class="w-16 h-16 object-cover rounded border" />
                                <div class="flex-1">
                                    <h5 class="font-semibold text-gray-900 mb-1">{{ item.productName }}</h5>
                                    <div class="flex items-center gap-2 text-sm text-gray-600 mb-1">
                                        <span *ngIf="item.color" class="inline-flex items-center gap-1">
                                            <div class="w-3 h-3 rounded-full border" [ngStyle]="{ 'background-color': item.color }"></div>
                                            Color
                                        </span>
                                        <span *ngIf="item.color && item.size"> • </span>
                                        <span *ngIf="item.size">Size: {{ item.size }}</span>
                                    </div>
                                    <div class="text-sm text-gray-600">Quantity: {{ item.quantity }}</div>
                                </div>
                                <div class="text-right">
                                    <div class="font-semibold text-gray-900 text-lg">{{ item.totalPrice.toFixed(2) }} $</div>
                                    <div class="text-sm text-gray-600">{{ item.unitPrice.toFixed(2) }} $ each</div>
                                </div>
                            </div>
                        </div>

                        <p-divider></p-divider>

                        <!-- Total and Payment Method -->
                        <div class="space-y-4">
                            <div class="flex justify-between items-center text-xl font-bold">
                                <span>Total ({{ getTotalItems() }} items):</span>
                                <span class="text-green-600">{{ totalAmount }} $</span>
                            </div>

                            <div class="flex justify-between items-center text-lg">
                                <span class="text-gray-700">Payment Method:</span>
                                <span class="font-semibold">{{ getPaymentMethodDisplay() }}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Next Steps -->
                    <div class="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-6">
                        <h3 class="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                            <i class="pi pi-info-circle"></i>
                            What's Next?
                        </h3>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-blue-800">
                            <div class="flex items-start gap-3">
                                <i class="pi pi-envelope text-green-600 mt-1"></i>
                                <div>
                                    <div class="font-semibold">Email Confirmation</div>
                                    <div class="text-sm">You'll receive a confirmation email shortly</div>
                                </div>
                            </div>
                            <div class="flex items-start gap-3">
                                <i class="pi pi-truck text-blue-600 mt-1"></i>
                                <div>
                                    <div class="font-semibold">Order Processing</div>
                                    <div class="text-sm">We'll notify you when shipped</div>
                                </div>
                            </div>
                            <div class="flex items-start gap-3">
                                <i class="pi pi-mobile text-purple-600 mt-1"></i>
                                <div>
                                    <div class="font-semibold">Track Progress</div>
                                    <div class="text-sm">Monitor status in your account</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button pButton label="Continue Shopping" icon="pi pi-shopping-cart" (click)="continueShopping()" class="p-button-lg" severity="success"></button>
                        <button pButton label="View My Orders" icon="pi pi-list" (click)="viewOrders()" class="p-button-outlined p-button-lg"></button>
                        <button pButton label="Download Invoice" icon="pi pi-download" (click)="downloadInvoice()" class="p-button-outlined p-button-lg"></button>
                    </div>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-steps .p-steps-item.p-highlight .p-steps-number {
                background-color: #10b981;
                border-color: #10b981;
            }

            :host ::ng-deep .p-steps .p-steps-item.p-highlight .p-steps-title {
                color: #10b981;
                font-weight: 600;
            }

            :host ::ng-deep .p-button.p-button-lg {
                padding: 0.75rem 1.5rem;
                font-size: 1rem;
            }

            .otp-input {
                transition: all 0.2s ease-in-out;
                font-family: 'Courier New', monospace;
            }

            .otp-input:focus {
                transform: scale(1.05);
                box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
                border-color: #3b82f6 !important;
            }

            .otp-input:hover {
                border-color: #9ca3af;
            }

            /* Success animation */
            @keyframes celebrate {
                0% {
                    transform: scale(0.8);
                    opacity: 0;
                }
                50% {
                    transform: scale(1.1);
                }
                100% {
                    transform: scale(1);
                    opacity: 1;
                }
            }

            .celebrate {
                animation: celebrate 0.6s ease-out;
            }

            /* Gradient text effect */
            .gradient-text {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }

            /* Card hover effects */
            .order-item-card {
                transition: all 0.2s ease-in-out;
            }

            .order-item-card:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            }
        `
    ],
    providers: [MessageService]
})
export class OrderConfirmationComponent implements OnInit, OnDestroy {
    private popstateListener?: () => void;

    private paymentTimeOut: any;
    private readonly PAYMENT_TIMEOUT = 5 * 60 * 1000; // 5 minutes
    private beforeUnloadListener?: (Event: BeforeUnloadEvent) => void;
    private isComponentDestroyed = false;

    orderId: string = '';
    cardType: string = '';
    maskedCardNumber: string = '';
    totalAmount: number = 0;
    basketItemsIds: string[] = [];
    orderData: OrderConfirmationData | null = null;
    userInfo: UserInfo | null = null;

    // OTP Verification
    otpDigits: any;
    timeLeft: number = 30;
    isVerified: boolean = false;
    isResending: boolean = false;
    timer: any;

    // Steps
    steps: MenuItem[] = [{ label: 'Shipping' }, { label: 'Payment' }, { label: 'Confirmation' }];
    activeIndex: number = 2;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private customerService: CustomerServiceService,
        private messageService: MessageService,
        private invoiceService: InvoiceService
    ) {}

    ngOnInit(): void {
        this.route.queryParams.subscribe((params) => {
            this.orderId = params['orderId'];
            this.cardType = params['cardType'];
            this.maskedCardNumber = params['maskedCardNumber'];
            this.totalAmount = params['totalAmount'];
            this.basketItemsIds = params['basketItemsIds'];

            console.log('🔍 Order ID:', this.orderId);
            console.log('🔍 Card Type:', this.cardType);
            console.log('🔍 Masked Card Number:', this.maskedCardNumber);
            console.log('🔍 Total Amount:', this.totalAmount);
            console.log('🔍 Basket Items IDs:', this.basketItemsIds);

            if (this.orderId) {
                this.getUserInfo(); // ✅ Load user info first
                this.startTimer();
                //myCodes
                this.startPaymentTimeOut();
                this.setUpPageExitDetection();
            } else {
                this.router.navigate(['/basket-page']);
            }
        });
        setTimeout(() => {
            this.sendOtp();
        }, 500);
    }

    private startPaymentTimeOut(): void {
        this.paymentTimeOut = setTimeout(() => {
            if (!this.isVerified) {
                this.markPaymentAsFailedAndRedirect('Payment verification timeout');
            }
        }, this.PAYMENT_TIMEOUT);
    }

    private setUpPageExitDetection(): void {
        this.removeEventListeners();

        //Detect page refresh/close
        this.beforeUnloadListener = (event: BeforeUnloadEvent) => {
            if (!this.isVerified && !this.isComponentDestroyed) {
                this.markPaymentAsFailed();
                event.preventDefault();
                event.returnValue = '';
                return '';
            }
        };

        window.addEventListener('beforeunload', this.beforeUnloadListener);

        //Detect back button/navigation
        this.popstateListener = () => {
            if (!this.isVerified && !this.isComponentDestroyed) {
                event.preventDefault();
                this.markPaymentAsFailedAndRedirect('Navigation detected during payment verification');
            }
        };
        window.addEventListener('popstate', this.popstateListener);

        history.pushState(null, '', window.location.href);
    }

    private markPaymentAsFailedAndRedirect(reason: string): void {
        if (this.isComponentDestroyed) 
            return;
        this.markPaymentAsFailed();

        this.messageService.add({
            severity: 'error',
            summary: 'Payment Failed',
            detail: reason
        });
        setTimeout(() => {
            this.router.navigate(['/my-orders']);
        }, 1000);
    }

    private markPaymentAsFailed(): void {
        if (this.orderId) {
            this.customerService.markOrderAsFailed(this.orderId).subscribe({
                next: () => {
                    console.log('✅ Payment marked as failed');
                },
                error: (err) => {
                    console.error('❌ Error marking payment as failed:', err);
                }
            });
        }
    }

    private removeEventListeners(): void {
        if (this.beforeUnloadListener) {
            window.removeEventListener('beforeunload', this.beforeUnloadListener);
            this.beforeUnloadListener = undefined;
        }

        if (this.popstateListener) {
            window.removeEventListener('popstate', this.popstateListener);
            this.popstateListener = undefined;
        }
    }

    ngOnDestroy(): void {
        this.isComponentDestroyed = true;

        if (this.paymentTimeOut) {
            clearTimeout(this.paymentTimeOut);
        }

        if (this.timer) {
            clearInterval(this.timer);
        }

       this.removeEventListeners();

        if (!this.isVerified && this.orderId) {
            this.markPaymentAsFailed();
        }
    }

    getUserInfo(): void {
        this.customerService.getUserInfo().subscribe({
            next: (res) => {
                this.userInfo = res;
                console.log('✅ User info loaded:', this.userInfo);
            },
            error: (err) => {
                console.error('❌ Error fetching user info:', err);
            }
        });
    }

    startTimer(): void {
        this.timer = setInterval(() => {
            if (this.timeLeft > 0) {
                this.timeLeft--;
            } else {
                clearInterval(this.timer);
            }
        }, 1000);
    }

    formatTime(seconds: number): string {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    getMaskedPhoneNumber(): string {
        if (!this.userInfo) return '';
        const phone = this.userInfo.phoneNumber;
        return '*******' + phone.substring(phone.length - 4);
    }

    sendOtp(): void {
        this.messageService.add({
            severity: 'info',
            summary: 'OTP Sent',
            detail: 'Verification code has been sent to your phone'
        });
    }

    getOtpValue(): string {
        return this.otpDigits.join('');
    }

    clearOtp(): void {
        this.otpDigits = ['', '', '', '', '', ''];

        // Clear all input fields
        for (let i = 0; i < 6; i++) {
            const input = document.getElementById(`otp-${i}`) as HTMLInputElement;
            if (input) {
                input.value = '';
            }
        }

        // Focus on first input
        const firstInput = document.getElementById('otp-0') as HTMLInputElement;
        if (firstInput) {
            firstInput.focus();
        }
    }

    private markOrderAsConfirmed(orderId: string): void {
        const confirmedOrders = JSON.parse(sessionStorage.getItem('confirmedOrders') || '[]');
        if (!confirmedOrders.includes(orderId)) {
            confirmedOrders.push(orderId);
            sessionStorage.setItem('confirmedOrders', JSON.stringify(confirmedOrders));
        }
    }

    verifyOtp(): void {
        if (this.timeLeft === 0) {
            return;
        }

        const otpValue = this.otpDigits;

        console.log('🔍 Verifying OTP:', otpValue, 'for Order ID:', this.orderId);

        this.customerService.confirmPayment(this.orderId, otpValue).subscribe({
            next: (res: OrderConfirmationData) => {
                console.log('✅ Payment confirmed successfully:', res);

                if (this.paymentTimeOut) {
                    clearTimeout(this.paymentTimeOut);
                }

                // ✅ Set the order data from backend response
                this.orderData = {
                    orderId: res.orderId,
                    transactionId: res.transactionId,
                    estimatedDelivery: res.estimatedDelivery,
                    orderItems: res.orderItems
                };

                this.isVerified = true;

                this.markOrderAsConfirmed(this.orderId);

                //prevent going back to otp
                this.setupBackButtonProtection();
                history.pushState(null, '', window.location.href);

                if (this.timer) {
                    clearInterval(this.timer);
                }

                this.customerService.removeSelectedBasketItems(this.basketItemsIds).subscribe({
                    next: () => {
                        console.log('✅ Basket items removed successfully');
                    },
                    error: (err) => {
                        console.error('❌ Error removing basket items:', err);
                    }
                });

                this.messageService.add({
                    severity: 'success',
                    summary: 'Payment Confirmed! 🎉',
                    detail: 'Your order has been placed successfully!'
                });
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Payment Confirmation Failed! ❌',
                    detail: 'The digits are wrong. Please try again.'
                });
                console.error('❌ Payment confirmation failed:', err);
                this.clearOtp();
            }
        });
    }

    // Add this method to your component class:
    resendOtp(): void {
        if (this.isResending || this.timeLeft > 0) {
            return;
        }

        this.isResending = true;
        this.clearOtp();

        // Clear existing timer
        if (this.timer) {
            clearInterval(this.timer);
        }

        // Reset timer and restart
        setTimeout(() => {
            this.timeLeft = 30;
            this.startTimer();
            this.sendOtp();
            this.isResending = false;
        }, 1000);
    }

    getTotalItems(): number {
        if (!this.orderData?.orderItems) return 0;
        return this.orderData.orderItems.reduce((total, item) => total + item.quantity, 0);
    }

    getFormattedAddress(): string {
        if (!this.userInfo) return '';
        return [this.userInfo.userName, this.userInfo.address, this.userInfo.neighborhood, this.userInfo.district, `${this.userInfo.city}, ${this.userInfo.postCode}`, 'Türkiye'].filter(Boolean).join('\n');
    }

    getPaymentMethodDisplay(): string {
        if (!this.cardType || !this.maskedCardNumber) return 'Unknown Payment Method';
        return `${this.cardType} •••• ${this.maskedCardNumber}`;
    }

    private setupBackButtonProtection(): void {
        this.popstateListener = () => {
            if (this.isVerified) {
                history.pushState(null, '', window.location.href);
                this.router.navigate(['/customer-dashboard']);
            }
        };
        window.addEventListener('popstate', this.popstateListener);
    }

    continueShopping(): void {
        window.history.replaceState(null, '', window.location.href);
        this.router.navigate(['/customer-dashboard']);
    }

    viewOrders(): void {
        this.router.navigate(['/my-orders']);
    }

    downloadInvoice() {
        this.invoiceService.downloadInvoice(this.orderData.orderId);
        this.messageService.add({
            severity: 'info',
            summary: 'Download Invoice',
            detail: `Downloading invoice for order ID: ${this.orderData.orderId}`
        });
    }
}
