import { Component, OnInit } from '@angular/core';
import { CustomerServiceService, BasketItem } from '../../../myservices/customer/customer-service.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { UpdateInfoServiceService } from '../../../shared/update-info-service.service';

export interface FilteredProducts {
    productId: string;
    name: string;
    description: string;
    price: number;
    discountPrice: number;
    stockQuantity: number;
    soldQuantity: number;
    isActive: boolean;
    categoryId?: string;
    primaryImagePath?: string;
    createdDateTime?: string;
    lastUpdatedDateTime?: string;
}

export interface RelatedVariants {
    variantId: string;
    productId: string;
    color?: string;
    size?: string;
    stockQuantity?: number;
    soldQuantity?: number;
}

export interface ProductWithVariants extends FilteredProducts {
    variants: RelatedVariants[];
    selectedVariant?: RelatedVariants;
    quantity: number;
    showVariants: boolean;
}

@Component({
    selector: 'app-list-products',
    imports: [CommonModule, FormsModule, ToastModule],
    // Update the template section with inactive product styling:

    template: `
        <p-toast></p-toast>
        <div class="max-w-7xl mx-auto px-4 py-8">
            <!-- Loading State -->
            <div *ngIf="isLoading" class="flex justify-center items-center py-20">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>

            <!-- No Products Found -->
            <div *ngIf="noProductsFound && !isLoading" class="text-center py-20">
                <i class="pi pi-search text-6xl text-gray-300 mb-4"></i>
                <h2 class="text-2xl font-semibold text-gray-900 mb-2">No products found</h2>
                <p class="text-gray-600">Sorry, there are no products matching your search criteria.</p>
            </div>
            
            <!-- Products Grid -->
            <div *ngIf="!noProductsFound && !isLoading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                <div
                    *ngFor="let product of productsWithVariants; trackBy: trackByProductId"
                    class="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-200 group flex flex-col h-full"
                    [class.inactive-product]="!product.isActive"
                    [class.opacity-60]="!product.isActive">
                    
                    <!-- Inactive Product Badge -->
                    <div *ngIf="!product.isActive" 
                         class="absolute top-2 right-2 bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded shadow-lg z-20">
                        INACTIVE
                    </div>

                    <!-- Product Image with Hover Effect -->
                    <div class="relative cursor-pointer group" 
                         [class.pointer-events-none]="!product.isActive"
                         (click)="product.isActive && goToProductDetails(product.productId)">
                        <img 
                            [src]="getDisplayImage(product)" 
                            class="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                            [class.filter]="!product.isActive"
                            [class.grayscale]="!product.isActive"
                            [alt]="product.name"
                            (error)="onImageError($event)"
                        />
                        
                        <!-- Inactive Overlay -->
                        <div *ngIf="!product.isActive" 
                             class="absolute inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center">
                            <div class="text-white text-center">
                                <i class="pi pi-ban text-3xl mb-2 block"></i>
                                <span class="text-sm font-medium">Currently Unavailable</span>
                            </div>
                        </div>
                        
                        <!-- Hover Overlay with View Details (Active Products Only) -->
                        <div *ngIf="product.isActive" 
                             class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
                            <button class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 font-medium shadow-lg">
                                <i class="pi pi-eye mr-2"></i>View Details
                            </button>
                        </div>
                        
                        <!-- Discount Badge (Active Products Only) -->
                        <div *ngIf="product.isActive && product.discountPrice && product.discountPrice < product.price" 
                             class="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded shadow-lg z-10">
                            {{ getDiscountPercentage(product) }}% OFF
                        </div>
                    </div>

                    <!-- Product Info - Flex grow to push button to bottom -->
                    <div class="p-4 flex-1 flex flex-col"
                         [class.text-gray-500]="!product.isActive">
                        <!-- Product Name -->
                        <h3 class="text-base font-medium mb-2 line-clamp-2 transition-colors"
                            [class.text-gray-900]="product.isActive"
                            [class.text-gray-400]="!product.isActive"
                            [class.cursor-pointer]="product.isActive"
                            [class.hover:text-blue-600]="product.isActive"
                            (click)="product.isActive && goToProductDetails(product.productId)">
                            {{ product.name }}
                        </h3>

                        <!-- Price -->
                        <div class="flex items-center gap-2 mb-3">
                            <span class="text-lg font-bold"
                                  [class.text-green-600]="product.isActive"
                                  [class.text-gray-400]="!product.isActive">
                                {{ (product.discountPrice || product.price).toFixed(2) }} $
                            </span>
                            <span *ngIf="product.discountPrice && product.discountPrice < product.price" 
                                  class="text-sm line-through"
                                  [class.text-gray-400]="product.isActive"
                                  [class.text-gray-300]="!product.isActive">
                                {{ product.price.toFixed(2) }} $
                            </span>
                        </div>

                        <!-- Colors (if available and active) -->
                        <div *ngIf="product.isActive && hasColors(product)" class="mb-3">
                            <div class="flex items-center gap-2">
                                <span class="text-xs text-gray-600">Color:</span>
                                <div class="flex gap-1">
                                    <button
                                        *ngFor="let color of getUniqueColors(product.variants)"
                                        (click)="selectColor(product, color)"
                                        [ngStyle]="{'background-color': getColorValue(color)}"
                                        [class.ring-2]="product.selectedVariant?.color === color"
                                        [class.ring-blue-500]="product.selectedVariant?.color === color"
                                        class="w-5 h-5 rounded-full border border-gray-300 cursor-pointer hover:scale-110 transition-transform"
                                        [title]="color">
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- Colors for inactive products (grayed out) -->
                        <div *ngIf="!product.isActive && hasColors(product)" class="mb-3">
                            <div class="flex items-center gap-2">
                                <span class="text-xs text-gray-400">Color:</span>
                                <div class="flex gap-1">
                                    <div
                                        *ngFor="let color of getUniqueColors(product.variants)"
                                        [ngStyle]="{'background-color': getColorValue(color)}"
                                        class="w-5 h-5 rounded-full border border-gray-300 opacity-40 cursor-not-allowed"
                                        [title]="color + ' (unavailable)'">
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Size (if available) -->
                        <div *ngIf="product.selectedVariant?.size" class="mb-3">
                            <div class="flex items-center gap-2">
                                <span class="text-xs"
                                      [class.text-gray-600]="product.isActive"
                                      [class.text-gray-400]="!product.isActive">Size:</span>
                                <span class="text-sm font-medium"
                                      [class.text-gray-900]="product.isActive"
                                      [class.text-gray-400]="!product.isActive">{{ product.selectedVariant?.size }}</span>
                            </div>
                        </div>

                        <!-- Stock Status -->
                        <div class="text-xs mb-4">
                            <span *ngIf="product.isActive"
                                  [ngClass]="getStockQuantity(product) > 5 ? 'text-green-600' : 
                                           getStockQuantity(product) > 0 ? 'text-orange-600' : 'text-red-600'">
                                {{ getStockQuantity(product) > 0 ? getStockQuantity(product) + ' in stock' : 'Out of stock' }}
                            </span>
                            <span *ngIf="!product.isActive" class="text-gray-400">
                                Product temporarily unavailable
                            </span>
                        </div>

                        <!-- Spacer to push button to bottom -->
                        <div class="flex-1"></div>

                        <!-- Add to Basket / Quantity Controls - Fixed at bottom -->
                        <div class="mt-auto">
                            <!-- Inactive Product Button -->
                            <div *ngIf="!product.isActive">
                                <button 
                                    disabled
                                    class="w-full bg-gray-300 text-gray-500 font-medium py-2 px-4 rounded cursor-not-allowed shadow-sm flex items-center justify-center gap-2">
                                    <i class="pi pi-ban"></i>
                                    <span>Currently Unavailable</span>
                                </button>
                            </div>

                            <!-- Active Product - Add to Basket Button -->
                            <div *ngIf="product.isActive && !isInBasket(product)">
                                <button 
                                    (click)="addToBasket(product)"
                                    [disabled]="getStockQuantity(product) === 0 || isUpdatingBasket(product)"
                                    class="w-full bg-yellow-400 hover:bg-yellow-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-black font-medium py-2 px-4 rounded transition-colors shadow-sm flex items-center justify-center gap-2">
                                    <div *ngIf="isUpdatingBasket(product)" class="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                                    <span>{{ getStockQuantity(product) === 0 ? 'Out of Stock' : (isUpdatingBasket(product) ? 'Adding...' : 'Add to Basket') }}</span>
                                </button>
                            </div>

                            <!-- Active Product - Quantity Controls -->
                            <div *ngIf="product.isActive && isInBasket(product)">
                                <div class="flex items-center justify-between bg-gray-100 rounded p-2 border">
                                    <button 
                                        (click)="decreaseQuantity(product)"
                                        [disabled]="isUpdatingBasket(product)"
                                        class="w-7 h-7 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm">
                                        <i class="pi pi-minus text-xs" *ngIf="getBasketItemQuantity(product) > 1 && !isUpdatingBasket(product)"></i>
                                        <i class="pi pi-trash text-xs text-red-500" *ngIf="getBasketItemQuantity(product) === 1 && !isUpdatingBasket(product)"></i>
                                        <div *ngIf="isUpdatingBasket(product)" class="animate-spin rounded-full h-3 w-3 border border-gray-600 border-t-transparent"></div>
                                    </button>
                                    
                                    <div class="flex items-center gap-2">
                                        <!-- Loading spinner in the middle -->
                                        <div *ngIf="isUpdatingBasket(product)" class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                        <span class="font-medium text-sm">Qty: {{ getBasketItemQuantity(product) }}</span>
                                    </div>
                                    
                                    <button 
                                        (click)="increaseQuantity(product)"
                                        [disabled]="getBasketItemQuantity(product) >= getStockQuantity(product) || isUpdatingBasket(product)"
                                        class="w-7 h-7 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm">
                                        <i class="pi pi-plus text-xs" *ngIf="!isUpdatingBasket(product)"></i>
                                        <div *ngIf="isUpdatingBasket(product)" class="animate-spin rounded-full h-3 w-3 border border-gray-600 border-t-transparent"></div>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    styles: [`
        .line-clamp-2 {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        .animate-spin {
            animation: spin 1s linear infinite;
        }
        
        .group:hover .group-hover\\:scale-105 {
            transform: scale(1.05);
        }
        
        .group:hover .group-hover\\:opacity-100 {
            opacity: 1;
        }
        
        .group:hover .group-hover\\:translate-y-0 {
            transform: translateY(0);
        }
        
        .group:hover .group-hover\\:bg-opacity-40 {
            background-opacity: 0.4;
        }

        /* ✅ Inactive Product Styling */
        .inactive-product {
            position: relative;
            background-color: #f9fafb !important;
            border-color: #d1d5db !important;
        }

        .inactive-product .filter.grayscale {
            filter: grayscale(100%) brightness(0.8);
        }

        .inactive-product:hover {
            transform: none !important;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1) !important;
        }

        /* Prevent hover effects on inactive products */
        .inactive-product .group:hover .group-hover\\:scale-105 {
            transform: none !important;
        }
    `],
    providers: [MessageService]
})
export class ListProductsComponent implements OnInit {
    products: FilteredProducts[] = [];
    productsWithVariants: ProductWithVariants[] = [];
    searchText: string = '';
    categoryId: string = '';
    noProductsFound: boolean = false;
    isLoading: boolean = false;
    productIds: string[] = [];
    relatedVariants: RelatedVariants[] = [];
    basketItems: BasketItem[] = [];
    
    // Track loading states for individual products
    private updatingProducts = new Set<string>();

    constructor(
        private customerService: CustomerServiceService,
        private route: ActivatedRoute,
        private router: Router,
        private messageService: MessageService,
        private updateInfoService: UpdateInfoServiceService
    ) {}

    ngOnInit(): void {
        this.route.queryParams.subscribe((params) => {
            this.categoryId = params['categoryId'] || '';
            this.searchText = params['searchText'] || '';
            this.loadProducts();
        });
        this.loadBasketItems();
    }

    trackByProductId(index: number, product: ProductWithVariants): string {
        return product.productId;
    }

    // Check if a specific product is being updated
    isUpdatingBasket(product: ProductWithVariants): boolean {
        const key = this.getProductKey(product);
        return this.updatingProducts.has(key);
    }

    // Generate unique key for product/variant combination
    private getProductKey(product: ProductWithVariants): string {
        return `${product.productId}-${product.selectedVariant?.variantId || 'no-variant'}`;
    }

    // Set loading state for specific product with minimum timeout
    private setProductLoading(product: ProductWithVariants, loading: boolean) {
        const key = this.getProductKey(product);
        
        if (loading) {
            this.updatingProducts.add(key);
        } else {
            setTimeout(() => {
                this.updatingProducts.delete(key);
            }, 1100);
        }
    }

    loadProducts() {
        this.isLoading = true;
        this.customerService.getFilteredProducts(this.categoryId, this.searchText).subscribe({
            next: (res: any) => {
                this.isLoading = false;
                if (!Array.isArray(res) || res.length === 0) {
                    this.displayNoProductsFound();
                    return;
                }
                this.noProductsFound = false;
                this.products = res.map((p: FilteredProducts) => ({
                    ...p,
                    primaryImagePath: this.buildImageUrl(p.primaryImagePath)
                }));
                this.productIds = res.map((p: any) => p.productId);
                this.loadRelatedVariants();
            },
            error: (err) => {
                console.error('Error fetching filtered products:', err);
                this.isLoading = false;
                this.displayNoProductsFound();
            }
        });
    }

    buildImageUrl(imagePath: string | null | undefined): string {
        if (!imagePath) {
            return 'assets/images/default-product-image.png';
        }
        if (imagePath.startsWith('http')) {
            return imagePath;
        }
        const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
        return `https://localhost:7087${cleanPath}`;
    }

    getDisplayImage(product: ProductWithVariants): string {
        if (product.primaryImagePath && product.primaryImagePath !== 'assets/images/default-product-image.png') {
            return product.primaryImagePath;
        }
        return 'assets/images/default-product-image.png';
    }

    onImageError(event: any) {
        event.target.src = 'assets/images/default-product-image.png';
    }

    loadRelatedVariants() {
        if (this.productIds.length === 0) {
            this.combineProductsWithVariants();
            return;
        }

        this.customerService.getRelatedVariants(this.productIds).subscribe({
            next: (res) => {
                this.relatedVariants = Array.isArray(res) ? res : [];
                this.combineProductsWithVariants();
            },
            error: (err) => {
                console.error('Error fetching related variants:', err);
                this.relatedVariants = [];
                this.combineProductsWithVariants();
            }
        });
    }

    loadBasketItems() {
        this.customerService.getBasketItems().subscribe({
            next: (items) => {
                this.basketItems = Array.isArray(items) ? items : [];
                console.log('Basket items loaded:', this.basketItems);
            },
            error: (err) => {
                console.error('Error loading basket items:', err);
                this.basketItems = [];
            }
        });
    }

    combineProductsWithVariants() {
        this.productsWithVariants = this.products.map(product => {
            const variants = Array.isArray(this.relatedVariants)
            ?  this.relatedVariants.filter(v => v.productId === product.productId) : [];
            const firstVariant = variants.length > 0 ? variants[0] : undefined;
            
            return {
                ...product,
                variants: variants || [],
                selectedVariant: firstVariant,
                quantity: 1,
                showVariants: false
            };
        });
        
        console.log('Products with variants:', this.productsWithVariants);
    }

    hasColors(product: ProductWithVariants): boolean {
        return this.getUniqueColors(product.variants || []).length > 0;
    }

    getUniqueColors(variants: RelatedVariants[]): string[] {
        if (!variants || variants.length === 0) return [];
        const colors = variants.filter(v => v.color && v.color.trim() !== '').map(v => v.color!);
        return [...new Set(colors)];
    }

    selectColor(product: ProductWithVariants, color: string) {
        const variant = product.variants.find(v => v.color === color);
        if (variant) {
            product.selectedVariant = variant;
        }
    }

    getStockQuantity(product: ProductWithVariants): number {
        if (product.selectedVariant) {
            return product.selectedVariant.stockQuantity || 0;
        }
        return product.stockQuantity || 0;
    }

    getDiscountPercentage(product: FilteredProducts): number {
        if (!product.discountPrice || product.discountPrice >= product.price) return 0;
        return Math.round(((product.price - product.discountPrice) / product.price) * 100);
    }

    getColorValue(color: string): string {
        const colorMap: { [key: string]: string } = {
            'red': '#ef4444',
            'blue': '#3b82f6',
            'green': '#10b981',
            'yellow': '#f59e0b',
            'purple': '#8b5cf6',
            'pink': '#ec4899',
            'black': '#000000',
            'white': '#ffffff',
            'gray': '#6b7280',
            'grey': '#6b7280',
            'brown': '#92400e',
            'orange': '#f97316'
        };
        return colorMap[color.toLowerCase()] || color.toLowerCase();
    }

    isInBasket(product: ProductWithVariants): boolean {
        if (!this.basketItems || this.basketItems.length === 0) {
            return false;
        }
        
        return this.basketItems.some(item => 
            item.productId === product.productId && 
            (!product.selectedVariant || item.variantId === product.selectedVariant.variantId)
        );
    }

    getBasketItemQuantity(product: ProductWithVariants): number {
        if (!this.basketItems || this.basketItems.length === 0) {
            return 0;
        }
        
        const basketItem = this.basketItems.find(item => 
            item.productId === product.productId && 
            (!product.selectedVariant || item.variantId === product.selectedVariant.variantId)
        );
        return basketItem?.quantity || 0;
    }

    addToBasket(product: ProductWithVariants) {
        if (this.getStockQuantity(product) <= 0) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Out of Stock',
                detail: 'This item is currently out of stock'
            });
            return;
        }

        this.setProductLoading(product, true);

        const basketItem: BasketItem = {
            productId: product.productId,
            variantId: product.selectedVariant?.variantId,
            productName: product.name,
            quantity: 1,
            price: product.discountPrice || product.price,
            totalPrice: (product.discountPrice || product.price) * 1,
            color: product.selectedVariant?.color,
            size: product.selectedVariant?.size,
            imagePath: product.primaryImagePath
        };

        this.customerService.addToBasket(basketItem).subscribe({
            next: (res: any) => {
                const newItem = {...basketItem, basketItemId: res.basketItemId};
                
                // Add to basket items immediately for instant UI update
                this.basketItems.push(newItem);
                
                // Force change detection by creating new array
                this.basketItems = [...this.basketItems];
                
                this.setProductLoading(product, false);
                
                this.messageService.add({
                    severity: 'success',
                    summary: 'Added to Cart',
                    detail: `"${product.name}" added successfully!`,
                    life: 900
                });
                this.updateInfoService.notifyBasketQuantityUpdate();
            },
            error: (err) => {
                console.error('Error adding to basket:', err);
                this.setProductLoading(product, false);
                
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to add item to cart'
                });
            }
        });
    }

    increaseQuantity(product: ProductWithVariants) {
        console.log('Increeease was clikceeed!!!')
        const basketItem = this.basketItems.find(item => 
            item.productId === product.productId && 
            (!product.selectedVariant || item.variantId === product.selectedVariant.variantId)
        );
        console.log('Basket item found:', basketItem);

        if (basketItem && basketItem.basketItemId) {
            this.setProductLoading(product, true);
            
            this.customerService.increaseBasketItemQuantity(basketItem.basketItemId).subscribe({
                next: (res) => {
                    // Update quantity immediately
                    basketItem.quantity = (basketItem.quantity || 1) + 1;
                    
                    // Force change detection
                    this.basketItems = [...this.basketItems];
                    
                    this.setProductLoading(product, false);
                    
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Updated',
                        detail: 'Quantity increased',
                        life: 800
                    });
                },
                error: (err) => {
                    this.setProductLoading(product, false);
                    
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Failed to increase quantity'
                    });
                }
            });
        }
    }

    decreaseQuantity(product: ProductWithVariants) {
        const basketItem = this.basketItems.find(item => 
            item.productId === product.productId && 
            (!product.selectedVariant || item.variantId === product.selectedVariant.variantId)
        );

        if (basketItem && basketItem.basketItemId) {
            this.setProductLoading(product, true);
            
            if ((basketItem.quantity || 1) === 1) {
                // Remove item if quantity is 1
                this.customerService.removeBasketItem(basketItem.basketItemId).subscribe({
                    next: (res) => {
                        // Remove from basket immediately
                        this.basketItems = this.basketItems.filter(item => item.basketItemId !== basketItem.basketItemId);
                        
                        this.setProductLoading(product, false);
                        
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Removed',
                            detail: 'Item removed from cart',
                            life: 800
                        });
                        this.updateInfoService.notifyBasketQuantityUpdate();
                    },
                    error: (err) => {
                        this.setProductLoading(product, false);
                        
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to remove item'
                        });
                    }
                });
            } else {
                // Decrease quantity
                this.customerService.decreaseBasketItemQuantity(basketItem.basketItemId).subscribe({
                    next: (res) => {
                        // Update quantity immediately
                        basketItem.quantity = Math.max((basketItem.quantity || 1) - 1, 1);
                        
                        // Force change detection
                        this.basketItems = [...this.basketItems];
                        
                        this.setProductLoading(product, false);
                        
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Updated',
                            detail: 'Quantity decreased',
                            life: 800
                        });
                    },
                    error: (err) => {
                        this.setProductLoading(product, false);
                        
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to decrease quantity'
                        });
                    }
                });
            }
        }
    }

    removeFromBasket(product: ProductWithVariants) {
        const basketItem = this.basketItems.find(item => 
            item.productId === product.productId && 
            (!product.selectedVariant || item.variantId === product.selectedVariant.variantId)
        );

        if (basketItem && basketItem.basketItemId) {
            this.setProductLoading(product, true);
            
            this.customerService.removeBasketItem(basketItem.basketItemId).subscribe({
                next: (res) => {
                    // Remove from basket immediately
                    this.basketItems = this.basketItems.filter(item => item.basketItemId !== basketItem.basketItemId);
                    
                    this.setProductLoading(product, false);
                    
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Removed',
                        detail: 'Item removed from cart',
                        life: 800
                    });
                    this.updateInfoService.notifyBasketQuantityUpdate();
                },
                error: (err) => {
                    this.setProductLoading(product, false);
                    
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Failed to remove item'
                    });
                }
            });
        }
    }

    displayNoProductsFound() {
        this.noProductsFound = true;
    }

    goToProductDetails(productId: string) {
        this.router.navigate(['/product-details'], { queryParams: { productId } });
    }
}
    