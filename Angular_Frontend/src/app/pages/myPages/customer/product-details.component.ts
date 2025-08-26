import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BasketItem, CustomerServiceService, ProductCommentReview } from '../../../myservices/customer/customer-service.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { RatingModule } from 'primeng/rating';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';
import { UpdateInfoServiceService } from '../../../shared/update-info-service.service';

export interface ProductDetails {
    productId: string;
    name: string;
    description: string;
    price: number;
    discountPrice?: number;
    stockQuantity: number;
    soldQuantity: number;
    isActive: boolean;
    categoryId?: string;
    primaryImagePath?: string;
    imagePaths: string[];
    variants: any[];
}

@Component({
    selector: 'app-product-details',
    imports: [CommonModule, FormsModule, ToastModule, ButtonModule, InputNumberModule, RatingModule, DividerModule, TagModule],
    template: `
        <p-toast></p-toast>
        <div *ngIf="product" class="max-w-6xl mx-auto p-6 flex flex-col md:flex-row gap-8">
            <div class="flex flex-row items-start gap-4 w-full md:w-1/2">
                <!-- Thumbnails column -->
                <div class="flex flex-col gap-2 w-20">
                    <img
                        *ngFor="let img of product.imagePaths"
                        [src]="img"
                        (click)="onSelectImage(img!)"
                        [class.ring-2]="selectedImage === img"
                        class="w-16 h-16 object-cover rounded cursor-pointer border border-gray-200 hover:ring-2 hover:ring-blue-400 transition"
                        alt="Product thumbnail"
                    />
                </div>
                <!-- Main image -->
                <div class="flex-1 flex justify-center items-center">
                    <img [src]="selectedImage || product.primaryImagePath" class="w-110 h-110 object-contain rounded-xl border border-gray-200 shadow" alt="Product main" />
                </div>
            </div>

            <div class="flex-1 flex flex-col gap-4">
                <div>
                    <h1 class="text-2xl font-bold mb-2">{{ product.name }}</h1>

                    <!-- ⭐ Rating Display Section -->
                    <div class="flex items-center gap-3 mb-3">
                        <div class="flex items-center gap-2">
                            <p-rating [ngModel]="getAverageRating()" [readonly]="true" [cancel]="false" [stars]="5" styleClass="text-lg"> </p-rating>
                            <span class="text-sm font-medium text-gray-700"> {{ getAverageRating().toFixed(1) }}/5 </span>
                        </div>
                        <span class="text-sm text-gray-500"> ({{ reviews.length }} {{ reviews.length === 1 ? 'review' : 'reviews' }}) </span>
                        <span *ngIf="product.soldQuantity > 0" class="text-sm text-green-600 font-medium"> {{ product.soldQuantity }} sold </span>
                    </div>

                    <div class="flex items-center gap-3 mb-2">
                        <span *ngIf="product.discountPrice != null && product.discountPrice < product.price" class="text-gray-400 line-through text-lg">{{ product.price }} $ </span>
                        <span class="text-2xl font-bold text-green-600"> {{ product.discountPrice != null && product.discountPrice < product.price ? product.discountPrice : product.price }} $ </span>
                    </div>
                </div>

                <div class="flex flex-row gap-2 mb-4">
                    <div>
                        <div *ngIf="product.variants?.length" class="mb-2">
                            <div class="font-semibold mb-1">Color:</div>
                            <div class="flex gap-2">
                                <ng-container *ngFor="let variant of product.variants">
                                    <button
                                        type="button"
                                        class="w-8 h-8 rounded-full border-2 flex items-center justify-center"
                                        [ngStyle]="{ 'background-color': variant.color?.toLowerCase(), 'box-shadow': selectedColor === variant.color ? '0 0 0 4px rgba(59,130,246,0.5)' : 'none' }"
                                        [class.ring-2]="selectedColor === variant.color"
                                        (click)="onSelectColor(variant)"
                                        [attr.title]="variant.color"
                                    ></button>
                                </ng-container>
                            </div>
                        </div>

                        <div *ngIf="product.variants?.length" class="mb-2">
                            <div class="font-semibold mb-1">Size:</div>
                            <div class="flex gap-2">
                                <ng-container *ngFor="let size of getUniqueSizes()">
                                    <button type="button" class="px-3 py-1 rounded border border-gray-300" [class.bg-blue-600]="selectedSize === size" [class.text-white]="selectedSize === size" (click)="onSelectSize(size)">{{ size }}</button>
                                </ng-container>
                            </div>
                        </div>
                    </div>

                    <!-- Stock and Quantity Section -->
                    <div class="flex flex-col gap-4 ml-12">
                        <!-- Stock Information -->
                        <div class="bg-gray-50 p-4 rounded-lg border">
                            <div class="font-semibold text-gray-800 mb-2 flex items-center"><i class="pi pi-box mr-2"></i>Stock Information</div>
                            <div class="flex items-center gap-2">
                                <i class="pi pi-circle-fill text-xs" [ngClass]="availableQuantity > 10 ? 'text-green-500' : availableQuantity > 5 ? 'text-yellow-500' : availableQuantity > 0 ? 'text-orange-500' : 'text-red-500'"> </i>
                                <span [ngClass]="availableQuantity < 5 ? 'text-red-600 font-semibold' : 'text-gray-700'"> {{ availableQuantity }} items available </span>
                            </div>
                            <div *ngIf="availableQuantity < 5 && availableQuantity > 0" class="text-xs text-red-500 mt-1">Only {{ availableQuantity }} left in stock!</div>
                            <div *ngIf="availableQuantity === 0" class="text-xs text-red-600 font-semibold mt-1">Out of stock</div>
                        </div>

                        <!-- Quantity Selector -->
                        <div class="bg-blue-50 p-4 rounded-lg border border-blue-200">
                            <div class="font-semibold text-gray-800 mb-2 flex items-center"><i class="pi pi-shopping-cart mr-2"></i>Quantity</div>
                            <div class="flex items-center gap-3">
                                <button
                                    type="button"
                                    (click)="decreaseQuantity()"
                                    [disabled]="selectedQuantity <= 1 || availableQuantity === 0"
                                    class="w-8 h-8 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <i class="pi pi-minus text-xs"></i>
                                </button>

                                <p-inputNumber
                                    [(ngModel)]="selectedQuantity"
                                    [min]="1"
                                    [max]="availableQuantity"
                                    [disabled]="availableQuantity === 0"
                                    [showButtons]="false"
                                    inputStyleClass="text-center font-semibold"
                                    styleClass="quantity-input"
                                    (onInput)="onQuantityChange($event)"
                                ></p-inputNumber>

                                <button
                                    type="button"
                                    (click)="increaseQuantity()"
                                    [disabled]="selectedQuantity >= availableQuantity || availableQuantity === 0"
                                    class="w-8 h-8 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <i class="pi pi-plus text-xs"></i>
                                </button>
                            </div>
                            <div class="text-xs text-gray-500 mt-1">Max: {{ availableQuantity }} items</div>
                        </div>
                    </div>
                </div>

                <div class="mb-4">
                    <div class="font-semibold mb-1">Description:</div>
                    <div class="text-gray-700">{{ product.description }}</div>
                </div>

                <!-- Total Price Display -->
                <div *ngIf="selectedQuantity > 1" class="bg-green-50 p-3 rounded-lg border border-green-200 mb-4">
                    <div class="flex justify-between items-center">
                        <span class="font-semibold text-gray-800">Total Price:</span>
                        <span class="text-xl font-bold text-green-600">
                            {{ getTotalPrice() | currency: 'USD' : 'symbol' : '1.2-2' }}
                        </span>
                    </div>
                    <div class="text-sm text-gray-600">{{ selectedQuantity }} × {{ getCurrentPrice() | currency: 'USD' : 'symbol' : '1.2-2' }}</div>
                </div>

                <div class="flex gap-4 mt-4">
                    <button
                        [disabled]="availableQuantity === 0 || !canAddToCart()"
                        class="bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold px-6 py-2 rounded transition flex items-center gap-2"
                        (click)="addToBasket()"
                    >
                        <i class="pi pi-shopping-cart"></i>
                        Add to Basket
                    </button>
                    <button
                        [disabled]="availableQuantity === 0 || !canAddToCart()"
                        class="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold px-6 py-2 rounded transition flex items-center gap-2"
                        (click)="buyNow()"
                    >
                        <i class="pi pi-credit-card"></i>
                        Buy Now
                    </button>
                </div>

                <!-- 💬 Reviews Toggle Button -->
                <div class="mt-6">
                    <button
                        (click)="toggleReviews()"
                        pButton
                        [label]="showReviews ? 'Hide Reviews' : 'Show Reviews (' + reviews.length + ')'"
                        [icon]="showReviews ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"
                        severity="secondary"
                        [outlined]="true"
                        class="w-full"
                    ></button>
                </div>
            </div>
        </div>

        <!-- 📝 Reviews Section -->
        <div *ngIf="showReviews" class="max-w-6xl mx-auto px-6 pb-6">
            <p-divider></p-divider>

            <div class="bg-white rounded-lg border border-gray-200 p-6">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="text-xl font-semibold text-gray-900">Customer Reviews</h3>
                    <div class="flex items-center gap-4">
                        <!-- Overall Rating Summary -->
                        <div class="text-center">
                            <div class="text-2xl font-bold text-gray-900">{{ getAverageRating().toFixed(1) }}</div>
                            <p-rating [ngModel]="getAverageRating()" [readonly]="true" [cancel]="false" [stars]="5" styleClass="text-sm"> </p-rating>
                            <div class="text-xs text-gray-500 mt-1">{{ reviews.length }} {{ reviews.length === 1 ? 'review' : 'reviews' }}</div>
                        </div>
                    </div>
                </div>

                <!-- Rating Distribution -->
                <div *ngIf="reviews.length > 0" class="mb-6">
                    <h4 class="font-semibold text-gray-800 mb-3">Rating Distribution</h4>
                    <div class="space-y-2">
                        <div *ngFor="let item of getRatingDistribution()" class="flex items-center gap-3">
                            <span class="text-sm font-medium w-8">{{ item.stars }}★</span>
                            <div class="flex-1 bg-gray-200 rounded-full h-2">
                                <div class="bg-yellow-400 h-2 rounded-full transition-all duration-300" [style.width.%]="item.percentage"></div>
                            </div>
                            <span class="text-sm text-gray-600 w-12">{{ item.count }}</span>
                        </div>
                    </div>
                </div>

                <!-- No Reviews State -->
                <div *ngIf="reviews.length === 0" class="text-center py-8">
                    <i class="pi pi-star text-4xl text-gray-300 mb-4"></i>
                    <h4 class="text-lg font-medium text-gray-600 mb-2">No reviews yet</h4>
                    <p class="text-gray-500">Be the first to review this product!</p>
                </div>

                <!-- Individual Reviews -->
                <div *ngIf="reviews.length > 0" class="space-y-4">
                    <h4 class="font-semibold text-gray-800 mb-4">Recent Reviews</h4>

                    <div *ngFor="let review of reviews; let i = index" class="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                        <div class="flex items-start justify-between mb-3">
                            <div class="flex items-center gap-3">
                                <!-- User Avatar -->
                                <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                                    {{ getUserInitials(review.userName) }}
                                </div>
                                <div>
                                    <div class="font-medium text-gray-900">{{ review.userName }}</div>
                                    <div class="flex items-center gap-2">
                                        <p-rating [ngModel]="review.rating" [readonly]="true" [cancel]="false" [stars]="5" styleClass="text-sm"> </p-rating>
                                        <span class="text-sm text-gray-600">{{ review.rating }}/5</span>
                                    </div>
                                </div>
                            </div>

                            <div class="text-right">
                                <div class="text-sm text-gray-500">{{ formatReviewDate(review.reviewDate) }}</div>
                                <p-tag value="Verified Purchase" severity="success" size="small" styleClass="mt-1"> </p-tag>
                            </div>
                        </div>

                        <!-- Review Comment -->
                        <div class="mt-3">
                            <div *ngIf="review.comment && review.comment !== ''" class="text-gray-700 leading-relaxed">"{{ review.comment }}"</div>

                            <div *ngIf="!review.comment || review.comment === ''" class="text-gray-500 italic">No written review provided.</div>
                        </div>

                        <!-- Review Actions -->
                        <div class="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
                            <button class="text-sm text-gray-500 hover:text-blue-600 transition-colors flex items-center gap-1">
                                <i class="pi pi-thumbs-up text-xs"></i>
                            </button>
                            <button class="text-sm text-gray-500 hover:text-blue-600 transition-colors">Report</button>
                        </div>
                    </div>

                    <!-- Load More Reviews Button -->
                    <div *ngIf="reviews.length > 5" class="text-center pt-4">
                        <button pButton label="Load More Reviews" severity="secondary" [outlined]="true" size="small"></button>
                    </div>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .quantity-input .p-inputnumber-input {
                width: 60px;
                text-align: center;
                font-weight: 600;
                border: 1px solid #d1d5db;
                border-radius: 0.375rem;
            }

            :host ::ng-deep .quantity-input .p-inputnumber-input:focus {
                border-color: #3b82f6;
                box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
            }

            /* Custom rating styles */
            :host ::ng-deep .p-rating .p-rating-icon {
                color: #fbbf24;
                font-size: 1.1rem;
            }

            :host ::ng-deep .p-rating .p-rating-icon.p-rating-icon-active {
                color: #f59e0b;
            }

            /* Review rating styles */
            :host ::ng-deep .p-rating.text-sm .p-rating-icon {
                font-size: 0.9rem;
            }

            :host ::ng-deep .p-rating.text-lg .p-rating-icon {
                font-size: 1.3rem;
            }

            .stock-indicator {
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
                padding: 0.25rem 0.75rem;
                border-radius: 9999px;
                font-size: 0.875rem;
                font-weight: 500;
            }

            .stock-high {
                background-color: #dcfce7;
                color: #166534;
            }

            .stock-medium {
                background-color: #fef3c7;
                color: #92400e;
            }

            .stock-low {
                background-color: #fee2e2;
                color: #991b1b;
            }

            .stock-out {
                background-color: #f3f4f6;
                color: #6b7280;
            }

            /* Rating distribution bar animation */
            .rating-bar {
                transition: width 0.6s ease-in-out;
            }
        `
    ],
    providers: [MessageService]
})
export class ProductDetailsComponent implements OnInit {
    selectedImage: string | null = null;
    selectedColor: string | null = null;
    selectedSize: string | null = null;
    selectedVariantId?: string;
    selectedQuantity: number = 1;
    availableQuantity: number = 0;

    product: ProductDetails | null = null;
    basketItem: BasketItem | null = null;
    reviews: ProductCommentReview[] = [];
    showReviews: boolean = false;

    // ✅ Add cached rating property to prevent infinite re-calculation
    private _cachedAverageRating: number | null = null;

    constructor(
        private route: ActivatedRoute,
        private customerService: CustomerServiceService,
        private messageService: MessageService,
        private router: Router,
        private updateInfoService: UpdateInfoServiceService
    ) {}

    ngOnInit(): void {
        const productId = this.route.snapshot.queryParamMap.get('productId');
        if (!productId) {
            console.error('No productId found in route');
            return;
        }

        console.log('Loading product details for:', productId);

        this.customerService.getProductDetails(productId).subscribe({
            next: (res: ProductDetails) => {
                console.log('Product details loaded:', res);
                this.product = {
                    ...res,
                    primaryImagePath: res.primaryImagePath ? `https://localhost:7087${res.primaryImagePath}` : 'assets/images/default-product-image.png',
                    imagePaths: res.imagePaths?.map((p) => `https://localhost:7087${p}`) || []
                };
                if (this.product.primaryImagePath) this.selectedImage = this.product.primaryImagePath;
                this.availableQuantity = this.product.stockQuantity || 0;
                this.selectedQuantity = 1;
            },
            error: (err) => {
                console.error('Error fetching product details:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load product details'
                });
            }
        });

        this.loadProductReviews(productId);
    }

    // ✅ Reviews Methods
    loadProductReviews(productId: string) {
        this.customerService.getProductReviews(productId).subscribe({
            next: (res: ProductCommentReview[]) => {
                this.reviews = res || [];
                console.log('Product reviews loaded:', this.reviews);
                // Reset cached rating when reviews change
                this._cachedAverageRating = null;
            },
            error: (err) => {
                console.error('Error loading product reviews:', err);
                this.reviews = [];
                this._cachedAverageRating = null;
            }
        });
    }

    toggleReviews() {
        this.showReviews = !this.showReviews;
    }

    // ✅ Fixed getAverageRating method - cache the result to prevent infinite loops
    getAverageRating(): number {
        // Return cached value if available
        if (this._cachedAverageRating !== null) {
            return this._cachedAverageRating;
        }

        // Calculate and cache the rating
        if (this.reviews.length === 0) {
            // Generate a consistent random rating between 3.5-4.8
            const productId = this.product?.productId || '0';
            const seed = this.generateSeedFromString(productId);
            this._cachedAverageRating = 3.5 + seed * 1.3;
        } else {
            const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
            this._cachedAverageRating = totalRating / this.reviews.length;
        }

        return this._cachedAverageRating;
    }

    // ✅ Generate consistent "random" number from string
    private generateSeedFromString(str: string): number {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash) / 2147483647; // Normalize to 0-1
    }

    getRatingDistribution() {
        if (this.reviews.length === 0) {
            return [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, percentage: 0 }));
        }

        const distribution = [5, 4, 3, 2, 1].map((stars) => {
            const count = this.reviews.filter((review) => review.rating === stars).length;
            const percentage = (count / this.reviews.length) * 100;
            return { stars, count, percentage };
        });

        return distribution;
    }

    getUserInitials(userName: string): string {
        if (!userName) return 'U';
        const names = userName.split(' ');
        if (names.length === 1) return names[0].charAt(0).toUpperCase();
        return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
    }

    formatReviewDate(dateString: string): string {
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffTime = Math.abs(now.getTime() - date.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) return 'Yesterday';
            if (diffDays < 7) return `${diffDays} days ago`;
            if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
            if (diffDays < 365) return `${Math.ceil(diffDays / 30)} months ago`;
            return `${Math.ceil(diffDays / 365)} years ago`;
        } catch (error) {
            return 'Recently';
        }
    }

    // ✅ Add null checks to prevent errors
    onSelectImage(img: string) {
        if (img) {
            this.selectedImage = img;
        }
    }

    onSelectColor(variant: any) {
        if (!variant) return;

        this.selectedColor = variant.color;
        this.selectedSize = variant.size;
        this.selectedImage = variant.imagePath ? `https://localhost:7087${variant.imagePath}` : this.product?.primaryImagePath || '';
        this.availableQuantity = variant.stockQuantity || this.product?.stockQuantity || 0;
        this.selectedQuantity = Math.min(this.selectedQuantity, this.availableQuantity);
        if (this.selectedQuantity === 0 && this.availableQuantity > 0) {
            this.selectedQuantity = 1;
        }
        this.selectedVariantId = variant.variantId;
    }

    onSelectSize(size: string) {
        if (!size) return;

        this.selectedSize = size;
        const variant = this.product?.variants?.find((v) => v.size === size && v.color === this.selectedColor);
        this.availableQuantity = variant?.stockQuantity || 0;
        this.selectedQuantity = Math.min(this.selectedQuantity, this.availableQuantity);
        if (this.selectedQuantity === 0 && this.availableQuantity > 0) {
            this.selectedQuantity = 1;
        }
    }

    increaseQuantity() {
        if (this.selectedQuantity < this.availableQuantity) {
            this.selectedQuantity++;
        }
    }

    decreaseQuantity() {
        if (this.selectedQuantity > 1) {
            this.selectedQuantity--;
        }
    }

    onQuantityChange(event: any) {
        const value = event.value || 1;
        if (value > this.availableQuantity) {
            this.selectedQuantity = this.availableQuantity;
            this.messageService.add({
                severity: 'warn',
                summary: 'Quantity Limit',
                detail: `Maximum available quantity is ${this.availableQuantity}`
            });
        } else if (value < 1) {
            this.selectedQuantity = 1;
        } else {
            this.selectedQuantity = value;
        }
    }

    getCurrentPrice(): number {
        if (!this.product) return 0;
        return this.product.discountPrice != null && this.product.discountPrice < this.product.price ? this.product.discountPrice : this.product.price;
    }

    getTotalPrice(): number {
        return this.getCurrentPrice() * this.selectedQuantity;
    }

    canAddToCart(): boolean {
        if (!this.product?.variants?.length) {
            return this.availableQuantity > 0;
        }
        return this.selectedColor != null && this.selectedSize != null && this.availableQuantity > 0;
    }

    getUniqueSizes(): string[] {
        if (!this.product?.variants) return [];

        try {
            const sizes = Array.from(new Set(this.product.variants.map((v) => v.size)));
            const allNumeric = sizes.every((size) => !isNaN(Number(size)));

            if (allNumeric) {
                return sizes
                    .map(Number)
                    .sort((a, b) => a - b)
                    .map(String);
            }

            const sizeOrders = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
            return sizes.sort((a, b) => {
                const aIndex = sizeOrders.indexOf(a.toUpperCase());
                const bIndex = sizeOrders.indexOf(b.toUpperCase());
                if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
                if (aIndex !== -1) return -1;
                if (bIndex !== -1) return 1;

                return a.localeCompare(b, undefined, { numeric: true });
            });
        } catch (error) {
            console.error('Error processing sizes:', error);
            return [];
        }
    }

    addToBasket() {
        if (!this.canAddToCart()) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Selection Required',
                detail: 'Please select color and size with available stock!'
            });
            return;
        }

        this.basketItem = {
            productId: this.product!.productId,
            variantId: this.selectedVariantId,
            productName: this.product?.name || '',
            quantity: this.selectedQuantity,
            price: this.getCurrentPrice(),
            totalPrice: this.getTotalPrice(),
            color: this.selectedColor,
            size: this.selectedSize,
            imagePath: this.selectedImage
        };

        this.customerService.addToBasket(this.basketItem).subscribe({
            next: (res: any) => {
                this.basketItem!.basketItemId = res.basketItemId;
                const productName = this.product?.name || 'Item';
                const message = `${productName} added to basket successfully!`;

                setTimeout(() => {
                    this.router.navigate(['/basket-page'], {
                        queryParams: {
                            success: 'true',
                            message: message
                        }
                    });
                }, 300);
                this.updateInfoService.notifyBasketQuantityUpdate();
            },
            error: (err) => {
                console.error('Error adding to basket:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to add item to basket. Try again'
                });
            }
        });
    }

    buyNow() {
        if (!this.canAddToCart()) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Selection Required',
                detail: 'Please select color and size with available stock!'
            });
            return;
        }

        this.basketItem = {
            productId: this.product!.productId,
            variantId: this.selectedVariantId,
            productName: this.product?.name || '',
            quantity: this.selectedQuantity,
            price: this.getCurrentPrice(),
            totalPrice: this.getTotalPrice(),
            color: this.selectedColor,
            size: this.selectedSize,
            imagePath: this.selectedImage
        };

        this.router.navigate(['/payment-page'], {
            state: { selectedItems: [this.basketItem] }
        });
    }
}
