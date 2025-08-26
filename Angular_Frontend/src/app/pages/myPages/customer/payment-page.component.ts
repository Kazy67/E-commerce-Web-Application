import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { StepsModule } from 'primeng/steps';
import { MenuItem } from 'primeng/api';
import { BasketItem, CustomerServiceService } from '../../../myservices/customer/customer-service.service';
import { UserInfo } from '../../../layout/component/app.topbar';

export interface CustomerCard {
    cardId?: string;
    customerId: string;
    cardHolderName: string;
    maskedCardNumber: string;
    cardType: string;
    expiryMonth: string;
    expiryYear: string;
    paymentToken: string;
    isDefault: string;
    createdAt?: Date;
}

export interface PaymentRequest {
    orderId: string;
    amount: number;
    saveCard: boolean;
    customerId?: string;
    cardHolderName?: string;
    maskedCardNumber?: string;
    expiryMonth?: string;
    expiryYear?: string;
    cardType?: string;
    cardId?: string;
}

export interface SavedCard {
    cardId: string;
    cardHolderName: string;
    maskedCardNumber: string;
    cardType: string;
    expiryMonth: string;
    expiryYear: string;
    paymentToken: string;
    isDefault: string;
}

export interface Order {
    customerId: string;
    totalAmount: number;
    shippingAddress: string;
}

export interface OrderItem {
    productId: string;
    variantId?: string;
    productName: string;
    color?: string;
    size?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

@Component({
    selector: 'app-payment-page',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, ButtonModule, InputTextModule, DropdownModule, CheckboxModule, ToastModule, ConfirmDialogModule, ProgressSpinnerModule, StepsModule],
    template: `
        <p-toast></p-toast>
        <p-confirmDialog></p-confirmDialog>

        <!-- Add loading state to prevent empty page -->
        <div *ngIf="!isComponentReady" class="flex justify-center items-center min-h-screen">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>

        <div *ngIf="isComponentReady" class="min-h-screen bg-gray-50">
            <!-- Header -->
            <div class="bg-white shadow-sm border-b">
                <div class="max-w-7xl mx-auto px-4 py-4">
                    <div class="flex items-center justify-between">
                        <h1 class="text-2xl font-bold text-gray-900">Secure Checkout</h1>
                        <div class="flex items-center gap-2 text-sm text-gray-600">
                            <i class="pi pi-lock text-green-600"></i>
                            <span>Secure Payment</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Progress Steps -->
            <div class="bg-white border-b">
                <div class="max-w-7xl mx-auto px-4 py-3">
                    <p-steps [model]="steps" [activeIndex]="activeIndex" [readonly]="false"></p-steps>
                </div>
            </div>

            <div class="max-w-7xl mx-auto px-4 py-6">
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- Payment Form Section -->
                    <div class="lg:col-span-2 space-y-6">
                        <!-- Shipping Address -->
                        <div class="bg-white rounded-lg shadow-sm border p-6">
                            <h2 class="text-xl font-semibold text-gray-900 mb-4"><i class="pi pi-map-marker mr-2"></i>Shipping Address</h2>

                            <div class="bg-slate-100 border border-blue-200 rounded-lg p-4">
                                <div class="flex items-start gap-3">
                                    <div class="flex-1">
                                        <div class="text-sm text-gray-600 mb-1">Current delivery address</div>
                                        <div class="grid grid-cols-2 text-sm text-gray-800 leading-relaxed">
                                            <div>Address: {{ userInfo?.address }}</div>
                                            <div>Neighborhood: {{ userInfo?.neighborhood }}</div>
                                            <div>District: {{ userInfo?.district }}</div>
                                            <div>City: {{ userInfo?.city }} {{ userInfo?.postCode }}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="flex justify-end mt-2">
                                <button pButton label="Change Address" icon="pi pi-pencil" class="p-button-text" (click)="updateAddress()"></button>
                            </div>
                        </div>

                        <!-- Payment Method -->
                        <div class="bg-white rounded-lg shadow-sm border p-6">
                            <h2 class="text-xl font-semibold text-gray-900 mb-4"><i class="pi pi-credit-card mr-2"></i>Payment Method</h2>

                            <!-- Saved Cards -->
                            <div *ngIf="savedCards.length > 0" class="mb-6">
                                <h3 class="text-lg font-medium text-gray-900 mb-3">Saved Payment Methods</h3>
                                <div class="space-y-3">
                                    <div
                                        *ngFor="let card of savedCards"
                                        class="border rounded-lg p-4 cursor-pointer transition-all"
                                        [class.border-blue-500]="selectedCardId === card.cardId"
                                        [class.bg-blue-50]="selectedCardId === card.cardId"
                                        [class.ring-2]="card.isDefault === 'true'"
                                        [class.ring-green-200]="card.isDefault === 'true'"
                                        (click)="selectSavedCard(card)"
                                    >
                                        <div class="flex items-center justify-between">
                                            <div class="flex items-center gap-3">
                                                <input type="radio" [checked]="selectedCardId === card.cardId" (change)="selectSavedCard(card)" class="text-blue-600" />
                                                <div class="flex items-center gap-2">
                                                    <!-- ✅ Card Type Icon -->
                                                    <div
                                                        class="w-8 h-5 rounded flex items-center justify-center"
                                                        [ngClass]="{
                                                            'bg-blue-600': card.cardType === 'Visa',
                                                            'bg-red-600': card.cardType === 'Mastercard',
                                                            'bg-green-400': card.cardType === 'American Express',
                                                            'bg-gray-600': card.cardType === 'Unknown'
                                                        }"
                                                    >
                                                        <span class="text-white text-xs font-bold">
                                                            {{ card.cardType === 'Visa' ? 'V' : card.cardType === 'Mastercard' ? 'M' : card.cardType === 'American Express' ? 'A' : '?' }}
                                                        </span>
                                                    </div>
                                                    <span class="font-medium">**** **** **** {{ card.maskedCardNumber }}</span>

                                                    <!-- ✅ Default Badge -->
                                                    <span *ngIf="card.isDefault === 'true'" class="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium"> Default </span>
                                                </div>
                                            </div>
                                            <div class="text-sm text-gray-500">
                                                <div>{{ card.cardHolderName }}</div>
                                                <div>Expires {{ card.expiryMonth }}/{{ card.expiryYear }}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="mt-4 pt-4 border-t">
                                    <label class="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" [checked]="!selectedCardId" (change)="selectNewCard()" class="text-blue-600" />
                                        <span class="font-medium">Use a new payment method</span>
                                    </label>
                                </div>
                            </div>

                            <!-- New Card Form -->
                            <div *ngIf="!selectedCardId || savedCards.length === 0">
                                <h3 *ngIf="savedCards.length > 0" class="text-lg font-medium text-gray-900 mb-3">New Payment Method</h3>

                                <form [formGroup]="paymentForm" *ngIf="paymentForm">
                                    <div class="space-y-4">
                                        <div>
                                            <label class="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
                                            <input
                                                type="text"
                                                pInputText
                                                formControlName="cardHolderName"
                                                placeholder="Enter cardholder name"
                                                class="w-full"
                                                [class.ng-invalid]="paymentForm.get('cardHolderName')?.invalid && paymentForm.get('cardHolderName')?.touched"
                                            />
                                            <small *ngIf="paymentForm.get('cardHolderName')?.invalid && paymentForm.get('cardHolderName')?.touched" class="text-red-500">Cardholder name is required</small>
                                        </div>

                                        <div>
                                            <label class="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                                            <input
                                                type="text"
                                                pInputText
                                                formControlName="cardNumber"
                                                placeholder="1234 5678 9012 3456"
                                                maxlength="19"
                                                (input)="formatCardNumber($event)"
                                                class="w-full"
                                                [class.ng-invalid]="paymentForm.get('cardNumber')?.invalid && paymentForm.get('cardNumber')?.touched"
                                            />
                                            <small *ngIf="paymentForm.get('cardNumber')?.invalid && paymentForm.get('cardNumber')?.touched" class="text-red-500">Valid card number is required</small>
                                        </div>

                                        <div class="grid grid-cols-3 gap-4">
                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">Month</label>
                                                <p-dropdown formControlName="expiryMonth" [options]="months" placeholder="MM" styleClass="w-full" [class.ng-invalid]="paymentForm.get('expiryMonth')?.invalid && paymentForm.get('expiryMonth')?.touched">
                                                </p-dropdown>
                                            </div>
                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">Year</label>
                                                <p-dropdown formControlName="expiryYear" [options]="years" placeholder="YYYY" styleClass="w-full" [class.ng-invalid]="paymentForm.get('expiryYear')?.invalid && paymentForm.get('expiryYear')?.touched">
                                                </p-dropdown>
                                            </div>
                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                                                <input type="text" pInputText formControlName="cvv" placeholder="123" maxlength="4" class="w-full" [class.ng-invalid]="paymentForm.get('cvv')?.invalid && paymentForm.get('cvv')?.touched" />
                                            </div>
                                        </div>

                                        <div class="flex items-center gap-2">
                                            <p-checkbox formControlName="saveCard" binary="true" inputId="saveCard"> </p-checkbox>
                                            <label for="saveCard" class="text-sm text-gray-700 cursor-pointer"> Save this card for future purchases </label>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>

                    <!-- Order Summary -->
                    <div class="lg:col-span-1">
                        <div class="bg-white rounded-lg shadow-sm border p-6 sticky top-6">
                            <h2 class="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>

                            <!-- Selected Items -->
                            <div class="space-y-4 mb-6">
                                <div *ngFor="let item of selectedItems" class="flex gap-3">
                                    <img [src]="item.imagePath || 'assets/images/default-product.png'" [alt]="item.productName" class="w-16 h-16 object-cover rounded border" />
                                    <div class="flex-1 min-w-0">
                                        <h4 class="text-sm font-medium text-gray-900 line-clamp-2">{{ item.productName }}</h4>
                                        <div class="flex justify-start gap-1 text-xs text-gray-500 mt-1">
                                            <span *ngIf="item.color"> <div class="w-3 h-3 rounded-full" [ngStyle]="{ 'background-color': item.color }"></div></span>
                                            <span *ngIf="item.color && item.size"> • </span>
                                            <span *ngIf="item.size">{{ item.size }}</span>
                                        </div>
                                        <div class="flex justify-between items-center mt-2">
                                            <span class="text-xs text-gray-600">Qty: {{ item.quantity }}</span>
                                            <span class="text-sm font-semibold">{{ (item.price * item.quantity).toFixed(2) }} $</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Price Breakdown -->
                            <div class="space-y-3 py-4 border-t border-b">
                                <div class="flex justify-between text-sm">
                                    <span class="text-gray-600">Subtotal ({{ getTotalItems() }} items):</span>
                                    <span class="font-medium">{{ getSubtotal().toFixed(2) }} $</span>
                                </div>
                                <div class="flex justify-between text-sm">
                                    <span class="text-gray-600">Shipping:</span>
                                    <span class="font-medium text-green-600">FREE</span>
                                </div>
                                <div class="flex justify-between text-sm">
                                    <span class="text-gray-600">Tax (3%):</span>
                                    <span class="font-medium">{{ getTax().toFixed(2) }} $</span>
                                </div>
                            </div>

                            <div class="flex justify-between text-lg font-bold mt-4 mb-6">
                                <span>Total:</span>
                                <span class="text-red-600">{{ getTotal().toFixed(2) }} $</span>
                            </div>

                            <!-- Place Order Button -->
                            <p-button label="Place Order" icon="pi pi-check" [loading]="isProcessing" [disabled]="!isFormValid() || isProcessing" (onClick)="processPayment()" styleClass="w-full p-button-lg" severity="warn"> </p-button>

                            <!-- Security Info -->
                            <div class="mt-4 p-3 bg-gray-50 rounded-lg">
                                <div class="flex items-center gap-2 text-sm text-gray-600">
                                    <i class="pi pi-shield text-green-600"></i>
                                    <span>Your payment information is encrypted and secure</span>
                                </div>
                                <div class="flex items-center gap-2 text-sm text-gray-600 mt-1">
                                    <i class="pi pi-lock text-green-600"></i>
                                    <span>SSL secured checkout</span>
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
            .line-clamp-2 {
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            :host ::ng-deep .p-steps .p-steps-item .p-steps-title {
                font-size: 0.875rem;
            }

            :host ::ng-deep .p-button.p-button-lg {
                padding: 0.75rem 1.5rem;
                font-size: 1rem;
            }

            :host ::ng-deep .ng-invalid.ng-touched {
                border-color: #ef4444;
            }

            :host ::ng-deep .p-dropdown.ng-invalid.ng-touched {
                border-color: #ef4444;
            }
        `
    ],
    providers: [MessageService, ConfirmationService]
})
export class PaymentPageComponent implements OnInit {
    paymentForm!: FormGroup;
    userInfo: UserInfo | null = null;
    selectedItems: BasketItem[] = [];
    savedCards: SavedCard[] = []; // ✅ Updated to use SavedCard interface
    selectedCardId: string | null = null;
    isProcessing: boolean = false;
    isComponentReady: boolean = false;

    steps: MenuItem[] = [{ label: 'Shipping' }, { label: 'Payment' }, { label: 'Confirmation' }];
    activeIndex: number = 1;

    months = [
        { label: '01', value: '01' },
        { label: '02', value: '02' },
        { label: '03', value: '03' },
        { label: '04', value: '04' },
        { label: '05', value: '05' },
        { label: '06', value: '06' },
        { label: '07', value: '07' },
        { label: '08', value: '08' },
        { label: '09', value: '09' },
        { label: '10', value: '10' },
        { label: '11', value: '11' },
        { label: '12', value: '12' }
    ];

    years: { label: string; value: string }[] = [];

    constructor(
        private fb: FormBuilder,
        private router: Router,
        private customerService: CustomerServiceService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {
        this.initializeForms();
        this.generateYears();

        // Get selected items from navigation state
        const navigation = this.router.getCurrentNavigation();
        if (navigation?.extras.state?.['selectedItems']) {
            this.selectedItems = navigation.extras.state['selectedItems'];
            console.log('Selected items from navigation:', this.selectedItems); // Debug log
        }

        // Set component ready after a short delay to ensure everything is initialized
        setTimeout(() => {
            this.isComponentReady = true;
            console.log('Component ready set to true'); // Debug log
        }, 100);
    }

    ngOnInit(): void {
        if (this.selectedItems.length === 0) {
            console.log('No items selected, redirecting...'); // Debug log
            this.messageService.add({
                severity: 'warn',
                summary: 'No Items',
                detail: 'No items selected for checkout'
            });
            this.router.navigate(['/basket-page']);
            return;
        }
        this.loadUserInfo();
    }

    initializeForms() {
        console.log('Initializing forms'); // Debug log
        this.paymentForm = this.fb.group({
            cardHolderName: ['', [Validators.required, Validators.minLength(2)]],
            cardNumber: ['', [Validators.required, Validators.pattern(/^\d{4}\s\d{4}\s\d{4}\s\d{4}$/)]],
            expiryMonth: ['', Validators.required],
            expiryYear: ['', Validators.required],
            cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
            saveCard: [false]
        });
        console.log('PaymentForm initialized:', this.paymentForm); // Debug log
    }

    loadUserInfo() {
        console.log('Loading user info'); // Debug log
        this.customerService.getUserInfo().subscribe({
            next: (res) => {
                console.log('User info loaded:', res); // Debug log
                this.userInfo = res;

                // ✅ Load saved cards after user info is loaded
                this.loadSavedCards();

                this.isComponentReady = true;
            },
            error: (err) => {
                console.log('Error loading user info:', err);
                this.isComponentReady = true;
            }
        });
    }

    // ✅ Add method to load saved cards
    loadSavedCards() {
        if (!this.userInfo?.customerId) {
            console.log('No customer ID available');
            return;
        }

        console.log('Loading saved cards for customer:', this.userInfo.customerId);
        this.customerService.getSavedCards(this.userInfo.customerId).subscribe({
            next: (cards) => {
                console.log('Saved cards loaded:', cards);

                // ✅ Sort cards - default first, then by creation order
                this.savedCards = cards.sort((a, b) => {
                    // If one is default and other is not, default comes first
                    if (a.isDefault === 'true' && b.isDefault !== 'true') return -1;
                    if (b.isDefault === 'true' && a.isDefault !== 'true') return 1;
                    // Otherwise maintain original order
                    return 0;
                });

                // ✅ Auto-select default card if exists
                const defaultCard = this.savedCards.find((card) => card.isDefault === 'true');
                if (defaultCard) {
                    this.selectedCardId = defaultCard.cardId;
                    console.log('Auto-selected default card:', defaultCard.cardId);
                }
            },
            error: (err) => {
                console.error('Error loading saved cards:', err);
                this.savedCards = []; // ✅ Set empty array on error
            }
        });
    }

    formatCardNumber(event: any) {
        let value = event.target.value.replace(/\s/g, '');
        let formattedValue = value.replace(/(.{4})/g, '$1 ').trim();
        if (formattedValue.length > 19) {
            formattedValue = formattedValue.substring(0, 19);
        }
        this.paymentForm.patchValue({ cardNumber: formattedValue });
    }

    selectSavedCard(card: SavedCard) {
        this.selectedCardId = card.cardId;
        console.log('Selected saved card:', card.cardId);
    }

    selectNewCard() {
        this.selectedCardId = null;
    }

    isFormValid(): boolean {
        // Add null check and more detailed validation
        if (!this.paymentForm) {
            console.log('PaymentForm is null/undefined'); // Debug log
            return false;
        }

        const isValid = this.selectedCardId ? true : this.paymentForm.valid;
        console.log('Form validation result:', isValid); // Debug log
        return isValid;
    }

    getTotalItems(): number {
        return this.selectedItems.reduce((total, item) => total + item.quantity, 0);
    }

    getSubtotal(): number {
        return this.selectedItems.reduce((total, item) => total + item.price * item.quantity, 0);
    }

    getTax(): number {
        return this.getSubtotal() * 0.03;
    }

    getTotal(): number {
        return this.getSubtotal() + this.getTax();
    }

    updateAddress() {
        this.router.navigateByUrl('/update-address');
    }

    generateYears() {
        const currentYear = new Date().getFullYear();
        this.years = [];
        for (let i = currentYear; i <= currentYear + 15; i++) {
            this.years.push({ label: i.toString(), value: i.toString() });
        }
    }

    processPayment() {
        console.log('Process payment called'); // Debug log
        if (!this.isFormValid()) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Form Invalid',
                detail: 'Please fill in all required fields'
            });
            return;
        }

        this.confirmationService.confirm({
            message: `Are you sure you want to place this order for $${this.getTotal().toFixed(2)}?`,
            header: 'Confirm Order',
            icon: 'pi pi-question-circle',
            accept: () => {
                this.submitOrder();
            }
        });
    }

    submitOrder() {
        this.isProcessing = true;
        const shippingAddress = [this.userInfo?.address, this.userInfo?.neighborhood, this.userInfo?.district, `${this.userInfo?.city} ${this.userInfo?.postCode}`].filter(Boolean).join(', ');

        const orderData: Order = {
            customerId: this.userInfo?.customerId || '',
            totalAmount: this.getTotal(),
            shippingAddress: shippingAddress
        };

        this.customerService.createOrder(orderData).subscribe({
            next: (orderResponse: any) => {
                const orderId = orderResponse.orderId;
                console.log('Order created successfully with ID:', orderId);
               

                const orderItems: OrderItem[] = this.selectedItems.map((item) => ({
                    productId: item.productId,
                    variantId: item.variantId,
                    productName: item.productName,
                    color: item.color ?? undefined,
                    size: item.size ?? undefined,
                    quantity: item.quantity,
                    unitPrice: item.price,
                    totalPrice: item.price * item.quantity
                }));

                console.log('Order items to be created:', orderItems);

                this.customerService.createOrderItems(orderItems, orderId).subscribe({
                    next: (itemsResponse) => {
                        console.log('Order items created successfully');

                        let cardType = '';
                        let maskedCardNumber = '';

                        const paymentData: PaymentRequest = {
                            orderId: orderId,
                            amount: this.getTotal(),
                            saveCard: this.paymentForm.value.saveCard || false
                        };

                        if (this.selectedCardId) {
                            const selectedCard = this.savedCards.find((c) => c.cardId === this.selectedCardId);
                            if (selectedCard) {
                                paymentData.cardId = this.selectedCardId;
                                cardType = selectedCard.cardType;
                                maskedCardNumber = selectedCard.maskedCardNumber;
                            }
                        } else {
                            // ✅ Using new card - validate required fields
                            if (!this.paymentForm.value.cardHolderName || !this.paymentForm.value.cardNumber || !this.paymentForm.value.expiryMonth || !this.paymentForm.value.expiryYear) {
                                this.isProcessing = false;
                                this.messageService.add({
                                    severity: 'error',
                                    summary: 'Validation Error',
                                    detail: 'Please fill in all required card fields'
                                });
                                return;
                            }

                            cardType = this.detectCardType(this.paymentForm.value.cardNumber);
                            maskedCardNumber = this.paymentForm.value.cardNumber.replace(/\s/g, '').slice(-4);

                            paymentData.customerId = this.userInfo?.customerId || '';
                            paymentData.cardHolderName = this.paymentForm.value.cardHolderName.trim();
                            paymentData.maskedCardNumber = this.paymentForm.value.cardNumber.replace(/\s/g, '').slice(-4);
                            paymentData.expiryMonth = this.paymentForm.value.expiryMonth;
                            paymentData.expiryYear = this.paymentForm.value.expiryYear;
                            paymentData.cardType = this.detectCardType(this.paymentForm.value.cardNumber);

                            console.log('Processing payment with new card');
                        }

                        this.customerService.processPayment(paymentData).subscribe({
                            next: (paymentResponse) => {
                                this.isProcessing = false;
                                this.messageService.add({
                                    severity: 'success',
                                    summary: 'Order Placed',
                                    detail: 'Your order has been placed successfully!',
                                    life: 1500
                                });

                                const totalAmount = this.getTotal().toFixed(2);
                                const basketItemsIds = this.selectedItems.map((item) => item.basketItemId);

                                setTimeout(() => {
                                    this.router.navigate(['/order-confirmation'], {
                                        queryParams: { orderId: orderId, cardType: cardType, maskedCardNumber: maskedCardNumber, totalAmount: totalAmount, basketItemsIds: basketItemsIds }
                                    });
                                }, 1000);
                            },
                            error: (err) => {
                                this.isProcessing = false;
                                console.error('Payment processing error:', err);
                                this.messageService.add({
                                    severity: 'error',
                                    summary: 'Payment Failed',
                                    detail: 'There was an error processing your payment. Please try again.'
                                });
                            }
                        });
                    },
                    error: (err) => {
                        this.isProcessing = false;
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Order Items Failed',
                            detail: 'There was an error creating your order items. Please try again.'
                        });
                    }
                });
            },
            error: (err) => {
                this.isProcessing = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Order Failed',
                    detail: 'There was an error creating your order. Please try again.'
                });
            }
        });
    }
    detectCardType(cardNumber: string): string {
        const number = cardNumber.replace(/\s/g, '');

        if (number.startsWith('4')) {
            return 'Visa';
        } else if (number.startsWith('5') || number.startsWith('2')) {
            return 'Mastercard';
        } else if (number.startsWith('3')) {
            return 'American Express';
        }

        return 'Unknown';
    }
}
