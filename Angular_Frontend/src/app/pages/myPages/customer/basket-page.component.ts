import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { BasketItem, CustomerServiceService } from '../../../myservices/customer/customer-service.service';
import { UpdateInfoServiceService } from '../../../shared/update-info-service.service';

@Component({
    selector: 'app-basket-page',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonModule, InputNumberModule, CheckboxModule, ToastModule, ConfirmDialogModule],
    template: `
        <p-toast></p-toast>
        <p-confirmDialog></p-confirmDialog>

        <div class="min-h-screen bg-gray-50">
            <!-- Header -->
            <div class="bg-white shadow-sm border-b">
                <div class="max-w-7xl mx-auto px-4 py-4">
                    <div class="flex items-center justify-between">
                        <h1 class="text-2xl font-bold text-gray-900">Shopping Basket</h1>
                        <div class="text-lg text-gray-600">{{ basketItems.length }} item{{ basketItems.length !== 1 ? 's' : '' }}</div>
                    </div>
                </div>
            </div>

            <div class="max-w-7xl mx-auto px-4 py-6">
                <div *ngIf="basketItems.length === 0" class="text-center py-16">
                    <div class="max-w-md mx-auto">
                        <i class="pi pi-shopping-cart text-6xl text-gray-300 mb-4"></i>
                        <h2 class="text-2xl font-semibold text-gray-900 mb-2">Your basket is empty</h2>
                        <p class="text-gray-600 mb-6">Add some products to get started!</p>
                        <p-button label="Continue Shopping" icon="pi pi-arrow-left" (onClick)="continueShopping()" styleClass="p-button-lg"> </p-button>
                    </div>
                </div>

                <div *ngIf="basketItems.length > 0" class="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <!-- Basket Items Section -->
                    <div class="lg:col-span-3">
                        <div class="bg-white rounded-lg shadow-sm border">
                            <!-- Select All Header -->
                            <div class="px-6 py-4 border-b bg-gray-50 rounded-t-lg">
                                <div class="flex items-center justify-between">
                                    <div class="flex items-center gap-3">
                                        <p-checkbox [(ngModel)]="selectAll" (onChange)="onSelectAll()" binary="true"> </p-checkbox>
                                        <span class="font-semibold text-gray-900"> Select all items ({{ basketItems.length }}) </span>
                                    </div>
                                    <p-button label="Delete Selected" icon="pi pi-trash" severity="danger" size="small" [disabled]="selectedItems.length === 0" (onClick)="deleteSelectedItems()"> </p-button>
                                </div>
                            </div>

                            <!-- Basket Items List -->
                            <div class="divide-y divide-gray-200">
                                <div *ngFor="let item of basketItems; trackBy: trackByItemId" class="p-6 hover:bg-gray-50 transition-colors">
                                    <div class="flex gap-4">
                                        <!-- Checkbox -->
                                        <div class="flex items-start pt-2">
                                            <p-checkbox [(ngModel)]="item.selected" (onChange)="onItemSelect(item.basketItemId)" binary="true"> </p-checkbox>
                                        </div>

                                        <!-- Product Image -->
                                        <div class="flex-shrink-0">
                                            <img [src]="item.imagePath || 'assets/images/default-product.png'" [alt]="item.productName" class="w-24 h-24 object-cover rounded-lg border border-gray-200" />
                                        </div>

                                        <!-- Product Details -->
                                        <div class="flex-1 min-w-0">
                                            <div class="flex flex-col sm:flex-row sm:justify-between gap-4">
                                                <div class="flex-1">
                                                    <h3 class="font-semibold text-gray-900 text-lg mb-2 line-clamp-2">
                                                        {{ item.productName }}
                                                    </h3>

                                                    <!-- Variant Details -->
                                                    <div *ngIf="item.color || item.size" class="flex gap-4 mb-3">
                                                        <div *ngIf="item.color" class="flex items-center gap-2">
                                                            <span class="text-sm text-gray-600">Color:</span>
                                                            <div class="flex items-center gap-2">
                                                                <div class="w-4 h-4 rounded-full border border-gray-300" [ngStyle]="{ 'background-color': item.color?.toLowerCase() }"></div>
                                                            </div>
                                                        </div>
                                                        <div *ngIf="item.size" class="flex items-center gap-2">
                                                            <span class="text-sm text-gray-600">Size:</span>
                                                            <span class="text-sm font-medium text-gray-800">{{ item.size }}</span>
                                                        </div>
                                                    </div>

                                                    <!-- Stock Status -->
                                                    <div class="flex items-center gap-2 mb-3">
                                                        <i class="pi pi-circle-fill text-xs text-green-500"></i>
                                                        <span class="text-sm text-green-600 font-medium">In Stock</span>
                                                    </div>

                                                    <!-- Quantity Controls -->
                                                    <div class="flex items-center gap-3">
                                                        <span class="text-sm text-gray-600">Qty:</span>
                                                        <div class="flex items-center border border-gray-300 rounded-md">
                                                            <button
                                                                type="button"
                                                                (click)="decreaseQuantity(item)"
                                                                [disabled]="item.quantity <= 1"
                                                                class="w-8 h-8 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                            >
                                                                <i class="pi pi-minus text-xs"></i>
                                                            </button>

                                                            <input
                                                                type="number"
                                                                [(ngModel)]="item.quantity"
                                                                (change)="onQuantityChange(item)"
                                                                [min]="1"
                                                                [max]="99"
                                                                class="w-12 h-8 text-center border-0 focus:ring-0 focus:outline-none text-sm font-medium"
                                                            />

                                                            <button
                                                                type="button"
                                                                (click)="increaseQuantity(item)"
                                                                [disabled]="item.quantity >= 10"
                                                                class="w-8 h-8 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                            >
                                                                <i class="pi pi-plus text-xs"></i>
                                                            </button>
                                                        </div>

                                                        <span class="text-xs text-gray-500">|</span>

                                                        <button type="button" (click)="removeItem(item)" class="text-sm text-red-600 hover:text-red-800 font-medium transition-colors">Delete</button>

                                                        <span class="text-xs text-gray-500">|</span>

                                                        <button type="button" class="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors">Save for later</button>
                                                    </div>
                                                </div>

                                                <!-- Price Section -->
                                                <div class="text-right flex-shrink-0">
                                                    <div class="text-2xl font-bold text-gray-900 mb-1">{{ item.price.toFixed(2) }} $</div>
                                                    <div *ngIf="item.quantity > 1" class="text-sm text-gray-600">{{ item.quantity }} × {{ item.price.toFixed(2) }} $</div>
                                                    <div class="text-lg font-semibold text-green-600 mt-2">Total: {{ (item.price * item.quantity).toFixed(2) }} $</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Order Summary Section -->
                    <div class="lg:col-span-1">
                        <div class="bg-white rounded-lg shadow-sm border p-6 sticky top-6">
                            <h2 class="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>

                            <div class="space-y-3 mb-4">
                                <div class="flex justify-between text-sm">
                                    <span class="text-gray-600">Items ({{ getSelectedItemsCount() }}):</span>
                                    <span class="font-medium">{{ getSubtotal().toFixed(2) }} $</span>
                                </div>
                                <div class="flex justify-between text-sm">
                                    <span class="text-gray-600">Shipping & handling:</span>
                                    <span class="font-medium text-green-600">FREE</span>
                                </div>
                                <div class="flex justify-between text-sm">
                                    <span class="text-gray-600">Tax:</span>
                                    <span class="font-medium">{{ getTax().toFixed(2) }} $</span>
                                </div>
                                <hr class="my-3" />
                                <div class="flex justify-between text-lg font-bold">
                                    <span class="text-gray-900">Order total:</span>
                                    <span class="text-red-600">{{ getTotal().toFixed(2) }} $</span>
                                </div>
                            </div>

                            <div class="space-y-3">
                                <p-button label="Proceed to Checkout" icon="pi pi-credit-card" [disabled]="getSelectedItemsCount() === 0" (onClick)="proceedToCheckout()" styleClass="w-full p-button-lg" severity="warn"> </p-button>

                                <p-button label="Continue Shopping" icon="pi pi-arrow-left" (onClick)="continueShopping()" styleClass="w-full" severity="secondary"> </p-button>
                            </div>

                            <!-- Payment Methods -->
                            <div class="mt-6 pt-6 border-t">
                                <div class="text-sm text-gray-600 mb-3">We accept:</div>
                                <div class="flex gap-2">
                                    <div class="w-8 h-5 bg-blue-600 rounded flex items-center justify-center">
                                        <span class="text-white text-xs font-bold">V</span>
                                    </div>
                                    <div class="w-8 h-5 bg-red-600 rounded flex items-center justify-center">
                                        <span class="text-white text-xs font-bold">M</span>
                                    </div>
                                    <div class="w-8 h-5 bg-green-400 rounded flex items-center justify-center">
                                        <span class="text-white text-xs font-bold">A</span>
                                    </div>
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

            :host ::ng-deep .p-checkbox .p-checkbox-box {
                border-radius: 4px;
            }

            :host ::ng-deep .p-button {
                font-weight: 500;
            }

            :host ::ng-deep .p-button.p-button-lg {
                padding: 0.75rem 1.5rem;
                font-size: 1rem;
            }

            input[type='number']::-webkit-outer-spin-button,
            input[type='number']::-webkit-inner-spin-button {
                -webkit-appearance: none;
                margin: 0;
            }

            input[type='number'] {
                -moz-appearance: textfield;
            }
        `
    ],
    providers: [MessageService, ConfirmationService]
})
export class BasketPageComponent implements OnInit {
    basketItems: BasketItem[] = [];
    selectAll: boolean = false;
    selectedItems: BasketItem[] = [];
    isLoading: boolean = false;

    constructor(
        private customerService: CustomerServiceService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private router: Router,
        private route: ActivatedRoute,
        private updateInfoService: UpdateInfoServiceService
    ) {}

    ngOnInit() {
        this.loadBasketItems();
        setTimeout(() => {
            this.checkForSuccessMessage();
        }, 200);
    }

    loadBasketItems() {
        this.isLoading = true;
        this.customerService.getBasketItems().subscribe({
            next: (items: BasketItem[]) => {
                this.basketItems = items.map((item) => ({
                    ...item
                }));
                this.isLoading = false;
                this.updateSelectedItems();
            },
            error: (err) => {
                console.error('Error loading basket items:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load basket items'
                });
                this.isLoading = false;
            }
        });
    }

    checkForSuccessMessage() {
        this.route.queryParams.subscribe((params) => {
            if (params['success'] === 'true') {
                const message = params['message'] || 'Item added to basket successfully!';

                this.messageService.add({
                    severity: 'success',
                    summary: 'Added to Basket',
                    detail: message,
                    life: 4000
                });

                this.router.navigate([], {
                    relativeTo: this.route,
                    queryParams: {},
                    replaceUrl: true
                });
            }
        });
    }

    trackByItemId(index: number, item: BasketItem): string {
        return item.productId + (item.variantId || '');
    }

    onSelectAll() {
        this.basketItems.forEach((item) => {
            if (!item.selected) {
                this.customerService.toggleBasketItem(item.basketItemId!).subscribe({
                    next: (res) => {
                        console.log('Item selection toggled:', res);
                    },
                    error: (err) => {
                        console.error('Error toggling item selection:', err);
                    }
                });
            }
            item.selected = this.selectAll;
        });
        this.updateSelectedItems();
    }

    onItemSelect(basketItemId: string) {
        this.customerService.toggleBasketItem(basketItemId).subscribe({
            next: (res) => {
                console.log('Item selection toggled:', res);
            },
            error: (err) => {
                console.error('Error toggling item selection:', err);
            }
        });
        this.updateSelectedItems();
    }

    updateSelectedItems() {
        this.selectAll = this.basketItems.length > 0 && this.basketItems.every((item) => item.selected);
        this.selectedItems = this.basketItems.filter((item) => item.selected);
    }

    increaseQuantity(item: BasketItem & { selected?: boolean }) {
        if (item.quantity < 10) {
            this.customerService.increaseBasketItemQuantity(item.basketItemId!).subscribe({
                next: (res) => {
                    this.messageService.add({
                        severity: 'info',
                        summary: 'Updated',
                        detail: `Increased quantity of "${item.productName}" to ${item.quantity}`
                    });
                    item.quantity++;
                    this.updateItemQuantity(item);
                },
                error: (err) => {
                    console.error('Error increasing quantity:', err);
                    this.messageService.add({
                        severity: 'warn',
                        summary: 'Limit Reached',
                        detail: 'There is no more stock available for this product.'
                    });
                }
            });
        } else {
            this.messageService.add({
                severity: 'warn',
                summary: 'Limit Reached',
                detail: 'Our company policy allows a maximum of 10 items per product in the basket.'
            });
        }
    }

    decreaseQuantity(item: BasketItem & { selected?: boolean }) {
        if (item.quantity > 1) {
            this.customerService.decreaseBasketItemQuantity(item.basketItemId!).subscribe({
                next: (res) => {
                    this.messageService.add({
                        severity: 'info',
                        summary: 'Updated',
                        detail: `Decreased quantity of "${item.productName}" to ${item.quantity}`
                    });
                    item.quantity--;
                    this.updateItemQuantity(item);
                },
                error: (err) => {
                    console.error('Error decreasing quantity:', err);
                }
            });
        }
    }

    onQuantityChange(item: BasketItem & { selected?: boolean }) {
        if (item.quantity < 1) {
            item.quantity = 1;
        } else if (item.quantity > 10) {
            item.quantity = 10;
        }
        this.updateItemQuantity(item);
    }

    updateItemQuantity(item: BasketItem & { selected?: boolean }) {
        // Here you would call your API to update the quantity
        // For now, we'll just update the total price locally
        item.totalPrice = item.price * item.quantity;
    }

    removeItem(item: BasketItem & { selected?: boolean }) {
        this.confirmationService.confirm({
            message: `Are you sure you want to remove "${item.productName}" from your basket?`,
            header: 'Remove Item',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.customerService.removeBasketItem(item.basketItemId!).subscribe({
                    next: (res) => {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Removed',
                            detail: res.message
                        });
                        this.updateInfoService.notifyBasketQuantityUpdate();
                    },
                    error: (err) => {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to remove item from basket'
                        });
                    }
                });
                this.basketItems = this.basketItems.filter((basketItem) => !(basketItem.productId === item.productId && basketItem.variantId === item.variantId));
                this.updateSelectedItems();
            }
        });
    }

    deleteSelectedItems() {
        if (this.selectedItems.length === 0) return;
        this.confirmationService.confirm({
            message: `Are you sure you want to remove ${this.selectedItems.length} selected item(s) from your basket?`,
            header: 'Remove Selected Items',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                const basketItemIds = this.selectedItems.map((item) => item.basketItemId!);
                this.customerService.removeSelectedBasketItems(basketItemIds).subscribe({
                    next: (res) => {
                        this.selectedItems = [];
                        this.selectAll = false;
                        this.updateInfoService.notifyBasketQuantityUpdate();
                    },
                    error: (err) => {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to remove, please try again'
                        });
                    }
                });
                this.basketItems = this.basketItems.filter((item) => !item.selected);
                this.selectedItems = [];
                this.selectAll = false;
                this.messageService.add({
                    severity: 'success',
                    summary: 'Removed',
                    detail: 'Selected items removed from basket'
                });
            }
        });
    }

    getSelectedItemsCount(): number {
        return this.selectedItems.reduce((total, item) => total + item.quantity, 0);
    }

    getSubtotal(): number {
        return this.selectedItems.reduce((total, item) => total + item.price * item.quantity, 0);
    }

    getTax(): number {
        return this.getSubtotal() * 0.03; // 3% tax
    }

    getTotal(): number {
        return this.getSubtotal() + this.getTax();
    }

    proceedToCheckout() {
        if (this.selectedItems.length === 0) {
            this.messageService.add({
                severity: 'warn',
                summary: 'No Items Selected',
                detail: 'Please select items to checkout'
            });
            return;
        }

        // Navigate to checkout with selected items
        this.router.navigate(['/payment-page'], {
            state: { selectedItems: this.selectedItems }
        });
    }

    continueShopping() {
        this.router.navigate(['/customer-dashboard']);
    }
}
