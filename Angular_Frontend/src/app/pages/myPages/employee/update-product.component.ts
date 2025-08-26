import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { FileUploadModule } from 'primeng/fileupload';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { RadioButtonModule } from 'primeng/radiobutton';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ProductsService } from '../../../myservices/products/products-service';
import { TextareaModule } from 'primeng/textarea';
import { ProductDetails } from '../customer/product-details.component';
import { forkJoin } from 'rxjs';
import { ColorPicker, ColorPickerModule } from 'primeng/colorpicker';

export interface UpdateProductDto {
    name?: string;
    description?: string;
    price?: number;
    discountPrice?: number;
    stockQuantity?: number;
}

export interface ProductImageDto {
    imageId: string;
    imagePath: string;
    altText?: string;
    isPrimary: boolean;
    productId: string;
}

// Add this interface at the top with your other interfaces
export interface ProductVariantDto {
    variantId: string;
    productId: string;
    color?: string;
    size?: string;
    imagePath?: string;
    stockQuantity: number;
}

export interface UpdateVariantDto {
    variantId: string;
    color?: string;
    size?: string;
    variantImage?: File;
    stockQuantity?: number;
}

@Component({
    selector: 'app-update-product',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        ButtonModule,
        InputTextModule,
        InputNumberModule,
        TextareaModule,
        FileUploadModule,
        ToastModule,
        ConfirmDialogModule,
        CardModule,
        DividerModule,
        RadioButtonModule,
        ColorPickerModule
    ],
    template: `
        <p-toast></p-toast>
        <p-confirmDialog></p-confirmDialog>

        <div class="min-h-screen bg-gray-50 p-6">
            <div class="max-w-7xl mx-auto">
                <!-- Header -->
                <div class="flex items-center  mb-8">
                    <div class="flex items-center gap-4">
                        <img src="assets/images/left-arrow.png" (click)="goBack()" class="w-13 h-10 cursor-pointer mr-3" />
                        <div>
                            <h1 class="text-3xl font-bold text-gray-900 mb-2">
                                <img src="assets/images/product-life-cycle.png" class="w-10 h-10 inline-block mr-2" />
                                Update Product
                            </h1>
                            <p class="text-gray-600">Edit product details and manage product images</p>
                        </div>
                    </div>

                    <div class="flex ml-10">
                        <p-button label="Save Changes" icon="pi pi-check" (onClick)="updateProduct()" severity="success" [loading]="isUpdating" [disabled]="productForm.invalid || isLoading"> </p-button>
                    </div>
                </div>

                <!-- Loading State -->
                <div *ngIf="isLoading" class="flex justify-center items-center py-20">
                    <div class="text-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p class="text-gray-600">Loading product details...</p>
                    </div>
                </div>

                <!-- Main Content -->
                <div *ngIf="!isLoading && product" class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <!-- Left Side - Product Form -->
                    <div class="space-y-6">
                        <p-card header="Product Information" styleClass="h-fit">
                            <form [formGroup]="productForm" class="space-y-6">
                                <!-- Product Name -->
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-2"> Product Name <span class="text-sky-500">*</span> </label>
                                    <input type="text" pInputText formControlName="name" placeholder="Enter product name" class="w-full" [class.ng-invalid]="productForm.get('name')?.invalid && productForm.get('name')?.touched" />
                                    <small *ngIf="productForm.get('name')?.invalid && productForm.get('name')?.touched" class="text-red-500"> Product name is required </small>
                                </div>

                                <!-- Description -->
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-2"> Description <span class="text-sky-500">*</span> </label>
                                    <textarea
                                        pInputTextarea
                                        formControlName="description"
                                        placeholder="Enter product description"
                                        rows="4"
                                        class="w-full"
                                        [class.ng-invalid]="productForm.get('description')?.invalid && productForm.get('description')?.touched"
                                    >
                                    </textarea>
                                    <small *ngIf="productForm.get('description')?.invalid && productForm.get('description')?.touched" class="text-red-500"> Description is required </small>
                                </div>

                                <!-- Price -->
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-2"> Price ($) <span class="text-sky-500">*</span> </label>
                                    <p-inputNumber
                                        formControlName="price"
                                        mode="decimal"
                                        [minFractionDigits]="2"
                                        [maxFractionDigits]="2"
                                        placeholder="0.00"
                                        styleClass="w-full"
                                        [class.ng-invalid]="productForm.get('price')?.invalid && productForm.get('price')?.touched"
                                    >
                                    </p-inputNumber>
                                    <small *ngIf="productForm.get('price')?.invalid && productForm.get('price')?.touched" class="text-red-500"> Valid price is required </small>
                                </div>

                                <!-- Discount Price -->
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-2"> Discount Price ($) <span class="text-gray-400">(Optional)</span> </label>
                                    <p-inputNumber formControlName="discountPrice" mode="decimal" [minFractionDigits]="2" [maxFractionDigits]="2" placeholder="0.00" styleClass="w-full"> </p-inputNumber>
                                    <small class="text-gray-500">Leave empty if no discount</small>
                                </div>

                                <!-- Stock Quantity -->
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-2"> Stock Quantity <span class="text-sky-500">*</span> </label>
                                    <p-inputNumber
                                        formControlName="stockQuantity"
                                        [showButtons]="true"
                                        buttonLayout="horizontal"
                                        [min]="0"
                                        placeholder="0"
                                        styleClass="w-full"
                                        [class.ng-invalid]="productForm.get('stockQuantity')?.invalid && productForm.get('stockQuantity')?.touched"
                                    >
                                    </p-inputNumber>
                                    <small *ngIf="productForm.get('stockQuantity')?.invalid && productForm.get('stockQuantity')?.touched" class="text-red-500"> Stock quantity is required </small>
                                </div>
                            </form>
                        </p-card>
                    </div>

                    <!-- Right Side - Images Management -->
                    <div class="space-y-6">
                        <p-card header="Product Images" styleClass="h-fit">
                            <!-- Current Images -->
                            <div *ngIf="productImages && productImages.length > 0" class="mb-6">
                                <h3 class="text-lg font-semibold text-gray-800 mb-4">Current Images ({{ productImages.length }})</h3>
                                <div class="grid grid-cols-2 gap-4">
                                    <div *ngFor="let image of productImages; let i = index; trackBy: trackByImageId" class="relative group border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-200">
                                        <!-- Image -->
                                        <div class="aspect-square">
                                            <img [src]="buildImageUrl(image.imagePath)" [alt]="image.altText || 'Product image ' + (i + 1)" class="w-full h-full object-cover" (error)="onImageError($event)" />
                                        </div>

                                        <!-- Primary Badge -->
                                        <div *ngIf="image.isPrimary" class="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-semibold shadow-md"><i class="pi pi-star mr-1"></i>Primary</div>

                                        <!-- Image Index -->
                                        <div class="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded-full font-medium">
                                            {{ i + 1 }}
                                        </div>

                                        <!-- Image Controls Overlay -->
                                        <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                                            <div class="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-3">
                                                <!-- Set as Primary Button -->
                                                <button
                                                    *ngIf="!image.isPrimary"
                                                    (click)="setPrimaryImage(image)"
                                                    class="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full transition-colors shadow-lg transform hover:scale-110"
                                                    title="Set as Primary Image"
                                                >
                                                    <i class="pi pi-star text-sm"></i>
                                                </button>

                                                <!-- Delete Button -->
                                                <button
                                                    (click)="deleteImage(image)"
                                                    [disabled]="productImages && productImages.length <= 1"
                                                    class="bg-red-500 hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white p-3 rounded-full transition-colors shadow-lg transform hover:scale-110 disabled:transform-none"
                                                    title="Delete Image"
                                                >
                                                    <i class="pi pi-trash text-sm"></i>
                                                </button>
                                            </div>
                                        </div>

                                        <!-- Radio Button for Primary -->
                                        <div class="absolute bottom-2 right-2 bg-white rounded-full p-1 shadow-md">
                                            <p-radioButton [value]="image.imageId" [(ngModel)]="selectedPrimaryImageId" (onClick)="setPrimaryImage(image)" name="primaryImage"> </p-radioButton>
                                        </div>
                                    </div>
                                </div>

                                <!-- Primary Image Info -->
                                <div class="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                                    <div class="flex items-center gap-2 text-sm text-green-800">
                                        <i class="pi pi-info-circle"></i>
                                        <span>The primary image will be displayed as the main product image in listings and details.</span>
                                    </div>
                                </div>
                            </div>

                            <p-divider></p-divider>

                            <!-- Add New Image -->
                            <div>
                                <h3 class="text-lg font-semibold text-gray-800 mb-4"><i class="pi pi-plus-circle mr-2 text-blue-600"></i>Add New Image</h3>

                                <!-- File Upload Area -->
                                <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 hover:bg-blue-50 transition-all duration-200">
                                    <input type="file" (change)="onFileSelected($event)" accept="image/*" class="hidden" #fileInput />

                                    <!-- Upload Trigger -->
                                    <div *ngIf="!selectedFile" (click)="fileInput.click()" class="cursor-pointer">
                                        <i class="pi pi-cloud-upload text-5xl text-gray-400 mb-4 block"></i>
                                        <h4 class="text-lg font-medium text-gray-700 mb-2">Upload Product Image</h4>
                                        <p class="text-gray-600 mb-2">Click to select an image or drag and drop</p>
                                        <p class="text-sm text-gray-400">Supports: PNG, JPG, JPEG (Max: 10MB)</p>
                                    </div>

                                    <!-- Selected File Preview -->
                                    <div *ngIf="selectedFile" class="space-y-4">
                                        <!-- Image Preview -->
                                        <div class="flex items-center justify-center gap-4 p-4 bg-gray-50 rounded-lg">
                                            <img *ngIf="imagePreview" [src]="imagePreview" class="w-24 h-24 object-cover rounded-lg border border-gray-300 shadow-sm" />
                                            <div class="flex-1 text-left">
                                                <h4 class="font-semibold text-gray-800 mb-1">{{ selectedFile.name }}</h4>
                                                <p class="text-sm text-gray-600 mb-1">Size: {{ (selectedFile.size / 1024 / 1024).toFixed(2) }} MB</p>
                                                <p class="text-xs text-gray-500">Type: {{ selectedFile.type }}</p>
                                            </div>
                                        </div>

                                        <!-- Alt Text Input -->
                                        <div class="text-left">
                                            <label class="block text-sm font-medium text-gray-700 mb-2"> <i class="pi pi-tag mr-1"></i>Alt Text (Optional) </label>
                                            <input type="text" pInputText [(ngModel)]="newImageAltText" placeholder="Describe the image for accessibility..." class="w-full" />
                                            <small class="text-gray-500">Helps with accessibility and SEO</small>
                                        </div>

                                        <!-- Primary Image Option -->
                                        <div class="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                            <input type="checkbox" id="setPrimary" [(ngModel)]="setAsNewPrimary" class="w-4 h-4 text-blue-600 rounded" />
                                            <label for="setPrimary" class="text-sm font-medium text-gray-700 cursor-pointer"> <i class="pi pi-star mr-1 text-yellow-500"></i>Set as primary image </label>
                                        </div>

                                        <!-- Action Buttons -->
                                        <div class="flex gap-3 justify-center pt-2">
                                            <p-button label="Upload Image" icon="pi pi-upload" (onClick)="uploadImage()" severity="success" [loading]="isUploadingImage" [disabled]="!selectedFile" size="small"> </p-button>

                                            <p-button label="Cancel" icon="pi pi-times" (onClick)="cancelImageSelection()" severity="secondary" [outlined]="true" size="small"> </p-button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- No Images State -->
                            <div *ngIf="!productImages || productImages.length === 0" class="text-center py-12">
                                <i class="pi pi-images text-6xl text-gray-300 mb-4 block"></i>
                                <h4 class="text-xl font-medium text-gray-600 mb-2">No images yet</h4>
                                <p class="text-gray-500 mb-4">Add your first product image to showcase your product</p>
                                <p-button label="Add First Image" icon="pi pi-plus" (onClick)="fileInput.click()" severity="info" size="small"> </p-button>
                            </div>
                        </p-card>
                    </div>
                </div>

                <!-- Product Variants Management Section -->
                <div class="col-span-1 lg:col-span-2 space-y-6 mt-8">
                    <p-card header="Product Variants" styleClass="w-full">
                        <!-- Current Variants -->
                        <div *ngIf="productVariants && productVariants.length > 0" class="mb-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4">Current Variants ({{ productVariants.length }})</h3>

                            <!-- Variants Grid -->
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <div *ngFor="let variant of productVariants; trackBy: trackByVariantId" class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                                    <!-- Variant Image -->
                                    <div class="aspect-square mb-4 rounded-lg overflow-hidden bg-gray-100">
                                        <img [src]="buildVariantImageUrl(variant.imagePath)" [alt]="'Variant ' + (variant.color || '') + ' ' + (variant.size || '')" class="w-full h-full object-cover" (error)="onImageError($event)" />
                                    </div>

                                    <!-- Variant Info -->
                                    <div class="space-y-2 mb-4">
                                        <div class="flex items-center gap-2">
                                            <img src="assets/images/color-wheel.png" class="w-5 h-5" />
                                            <span class="font-medium text-gray-700">Color:</span>
                                            <div class="w-5 h-5 rounded-full border-2 border-indigo-200 " [ngStyle]="{ 'background-color': variant.color }"></div>
                                        </div>

                                        <div class="flex items-center gap-2">
                                            <img src="assets/images/measurement.png" class="w-5 h-5" />
                                            <span class="font-medium text-gray-700">Size:</span>
                                            <span class="text-gray-600">{{ variant.size || 'N/A' }}</span>
                                        </div>

                                        <div class="flex items-center gap-2">
                                            <img src="assets/images/stock.png" class="w-5 h-5" />
                                            <span class="font-medium text-gray-700">Stock:</span>
                                            <span class="text-gray-600">{{ variant.stockQuantity }} units</span>
                                        </div>
                                    </div>

                                    <!-- Action Buttons -->
                                    <div class="flex gap-2">
                                        <p-button label="Edit" icon="pi pi-pencil" (onClick)="editVariant(variant)" severity="info" size="small" styleClass="flex-1"> </p-button>

                                        <p-button icon="pi pi-trash" (onClick)="deleteVariant(variant)" severity="danger" size="small" [outlined]="true" title="Delete Variant"> </p-button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- No Variants State -->
                        <div *ngIf="!productVariants || productVariants.length === 0" class="text-center py-12">
                            <i class="pi pi-tags text-6xl text-gray-300 mb-4 block"></i>
                            <h4 class="text-xl font-medium text-gray-600 mb-2">No variants yet</h4>
                            <p class="text-gray-500 mb-4">This product doesn't have any variants. You can add new variants.</p>
                            <p-button label="Add Variant" icon="pi pi-plus" (onClick)="addVariant()" severity="success"></p-button>
                        </div>

                        <p-divider></p-divider>

                        <!-- Edit Variant Form -->
                        <div *ngIf="editingVariant" class="mt-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4"><i class="pi pi-pencil mr-2 text-blue-600"></i>Edit Variant</h3>

                            <form [formGroup]="variantForm" class="space-y-6">
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <!-- Left Column - Form Fields -->
                                    <div class="space-y-2">
                                        <!-- Color -->
                                        <div class="grid grid-cols-2">
                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-2"> <i class="pi pi-palette text-fuchsia-300 mr-1"></i>Color </label>
                                                <input type="text" pInputText formControlName="color" (input)="onColorInputChange($event)" placeholder="Enter color hex value" class="w-full" />
                                            </div>
                                            <div class="ml-7">
                                                <label class="block text-sm font-semibold  text-gray-700 mb-2"> Color Picker </label>
                                                    <p-colorPicker [inline]="true" formControlName="colorPicker"
                                                     (onChange)="onColorPickerChange($event)" />
                                            </div>
                                        </div>

                                        <!-- Size -->
                                        <div>
                                            <label class="block text-sm font-medium text-gray-700 mb-2"> <i class="pi pi-expand mr-1 text-cyan-500"></i>Size </label>
                                            <input type="text" pInputText formControlName="size" placeholder="Enter size (e.g., S, M, L, XL)" class="w-full" />
                                        </div>

                                        <!-- Stock Quantity -->
                                        <div>
                                            <label class="block text-sm font-medium text-gray-700 mt-5 mb-2"> <i class="pi pi-box text-emerald-400 mr-1"></i>Stock Quantity <span class="text-red-500">*</span> </label>
                                            <p-inputNumber
                                                formControlName="stockQuantity"
                                                [showButtons]="true"
                                                buttonLayout="horizontal"
                                                [min]="0"
                                                placeholder="0"
                                                styleClass="w-full"
                                                [class.ng-invalid]="variantForm.get('stockQuantity')?.invalid && variantForm.get('stockQuantity')?.touched"
                                            >
                                            </p-inputNumber>
                                            <small *ngIf="variantForm.get('stockQuantity')?.invalid && variantForm.get('stockQuantity')?.touched" class="text-red-500"> Stock quantity is required </small>
                                        </div>
                                    </div>

                                    <!-- Right Column - Image Upload -->
                                    <div class="space-y-4">
                                        <!-- Current Image -->
                                        <div *ngIf="editingVariant.imagePath && !variantImagePreview">
                                            <label class="block text-sm font-medium text-gray-700 mb-2"> Current Image </label>
                                            <div class="aspect-square w-32 rounded-lg overflow-hidden border border-gray-300">
                                                <img [src]="buildVariantImageUrl(editingVariant.imagePath)" class="w-full h-full object-cover" />
                                            </div>
                                        </div>

                                        <!-- New Image Upload -->
                                        <div>
                                            <label class="block text-sm font-medium text-gray-700 mb-2"> <i class="pi pi-image text-orange-200 mr-1"></i>Update Image (Optional) </label>

                                            <div class="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                                                <input type="file" (change)="onVariantImageSelected($event)" accept="image/*" class="hidden" #variantFileInput />

                                                <div *ngIf="!variantImagePreview" (click)="variantFileInput.click()" class="cursor-pointer">
                                                    <i class="pi pi-cloud-upload text-3xl text-gray-400 mb-2 block"></i>
                                                    <p class="text-sm text-gray-600">Click to select image</p>
                                                    <p class="text-xs text-gray-400">PNG, JPG (Max: 10MB)</p>
                                                </div>

                                                <div *ngIf="variantImagePreview" class="space-y-3">
                                                    <img [src]="variantImagePreview" class="w-24 h-24 object-cover rounded-lg mx-auto border border-gray-300" />
                                                    <div class="flex gap-2 justify-center">
                                                        <p-button label="Change" icon="pi pi-refresh" (onClick)="variantFileInput.click()" severity="secondary" size="small" [outlined]="true"> </p-button>
                                                        <p-button label="Remove" icon="pi pi-times" (onClick)="selectedVariantImage = null; variantImagePreview = null" severity="danger" size="small" [outlined]="true"> </p-button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- Form Actions -->
                                <div class="flex gap-3 pt-4 border-t border-gray-200">
                                    <p-button label="Update Variant" icon="pi pi-check" (onClick)="updateVariant()" severity="success" [loading]="isUpdatingVariant" [disabled]="variantForm.invalid"> </p-button>

                                    <p-button label="Cancel" icon="pi pi-times" (onClick)="cancelVariantEdit()" severity="secondary" [outlined]="true"> </p-button>
                                </div>
                            </form>
                        </div>
                    </p-card>
                </div>

                <!-- Error State -->
                <div *ngIf="!isLoading && !product" class="text-center py-20">
                    <i class="pi pi-exclamation-triangle text-6xl text-red-400 mb-4"></i>
                    <h2 class="text-2xl font-semibold text-gray-900 mb-2">Product Not Found</h2>
                    <p class="text-gray-600 mb-4">The product you're looking for doesn't exist or has been removed.</p>
                    <p-button label="Go Back" icon="pi pi-arrow-left" (onClick)="goBack()" severity="secondary"></p-button>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-card .p-card-header {
                background: #f8fafc;
                border-bottom: 1px solid #e2e8f0;
                font-weight: 600;
                color: #1e293b;
            }

            :host ::ng-deep .p-inputnumber input {
                width: 100%;
            }

            :host ::ng-deep .ng-invalid.ng-touched {
                border-color: #ef4444;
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

            .aspect-square {
                aspect-ratio: 1 / 1;
            }

            /* Custom hover effects */
            .group:hover .transform {
                transform: scale(1.05);
            }
        `
    ],
    providers: [MessageService, ConfirmationService]
})
export class UpdateProductComponent implements OnInit {
    productForm!: FormGroup;
    product: ProductDetails | null = null;
    productImages: ProductImageDto[] = [];
    productVariants: ProductVariantDto[] = [];
    productId: string = '';
    isLoading: boolean = false;
    isUpdating: boolean = false;
    isUploadingImage: boolean = false;
    isUpdatingVariant: boolean = false;

    // Image handling
    selectedFile: File | null = null;
    imagePreview: string | null = null;
    newImageAltText: string = '';
    setAsNewPrimary: boolean = false;
    selectedPrimaryImageId: string = '';

    editingVariant: ProductVariantDto | null = null;
    variantForm!: FormGroup;
    selectedVariantImage: File | null = null;
    variantImagePreview: string | null = null;

    color: string | undefined;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private fb: FormBuilder,
        private productService: ProductsService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {
        this.initializeForm();
    }

    ngOnInit(): void {
        this.productId = this.route.snapshot.queryParamMap.get('productId') || '';
        console.log('ProductId from route:', this.productId); // ✅ Debug log

        if (!this.productId) {
            this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Product ID is required'
            });
            this.goBack();
            return;
        }
        this.loadProductDetails();
    }

    initializeForm(): void {
        this.productForm = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(2)]],
            description: ['', [Validators.required, Validators.minLength(10)]],
            price: [0, [Validators.required, Validators.min(0.01)]],
            discountPrice: [0],
            stockQuantity: [0, [Validators.required, Validators.min(0)]]
        });

        this.variantForm = this.fb.group({
            color: [''],
            colorPicker: [''],
            size: [''],
            stockQuantity: [0, [Validators.required, Validators.min(0)]]
        });
    }

    loadProductDetails(): void {
        this.isLoading = true;

        // ✅ Load both product details and images simultaneously
        forkJoin({
            product: this.productService.getProductDetails(this.productId),
            images: this.productService.getProductImages(this.productId)
        }).subscribe({
            next: ({ product, images }) => {
                // Set product details
                this.product = product;

                // ✅ Set product images with proper URLs
                this.productImages = images.map((img) => ({
                    ...img,
                    imagePath: `https://localhost:7087${img.imagePath}`
                }));

                this.productVariants = product.variants.map((variant) => ({
                    ...variant,
                    imagePath: `https://localhost:7087${variant.imagePath}`
                }));

                // ✅ Set the primary image ID for radio button
                const primaryImage = this.productImages.find((img) => img.isPrimary);
                this.selectedPrimaryImageId = primaryImage?.imageId || '';

                this.populateForm(product);
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading product data:', err);
                this.isLoading = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load product details'
                });
            }
        });
    }

    editVariant(variant: ProductVariantDto): void {
        this.editingVariant = { ...variant };
        this.color = variant.color || '#000000';
        this.variantForm.patchValue({
            color: variant.color || '',
            colorPicker: variant.color || '#000000',
            size: variant.size || '',
            stockQuantity: variant.stockQuantity
        });
    }

    cancelVariantEdit(): void {
        this.editingVariant = null;
        this.selectedVariantImage = null;
        this.variantImagePreview = null;
        this.variantForm.reset();
    }

    onColorChange(colorValue: string): void {
      this.color = colorValue;
      this.variantForm.patchValue({ color: colorValue, colorPicker: colorValue });
    }
    onColorPickerChange(event: any): void {
        const selectedColor = event.value;
        this.color = selectedColor;
        this.variantForm.patchValue({ color: selectedColor, colorPicker: selectedColor });
    }

    onColorInputChange(event: any): void {
        const colorValue = event.target.value;
        this.color = colorValue;
        this.variantForm.patchValue({ colorPicker: colorValue });
    }

    onVariantImageSelected(event: any): void {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 10 * 1024 * 1024) {
                this.messageService.add({
                    severity: 'warn',
                    summary: 'File Too Large',
                    detail: 'Please select an image smaller than 10MB'
                });
                return;
            }

            if (!file.type.startsWith('image/')) {
                this.messageService.add({
                    severity: 'warn',
                    summary: 'Invalid File Type',
                    detail: 'Please select a valid image file'
                });
                return;
            }

            this.selectedVariantImage = file;

            const reader = new FileReader();
            reader.onload = (e) => {
                this.variantImagePreview = e.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    }

    updateVariant(): void {
        if (!this.editingVariant || this.variantForm.invalid) {
            this.markVariantFormTouched();
            return;
        }

        this.isUpdatingVariant = true;
        const formData = new FormData();

        formData.append('VariantId', this.editingVariant.variantId);
        formData.append('Color', this.variantForm.get('color')?.value || '');
        formData.append('Size', this.variantForm.get('size')?.value || '');
        formData.append('StockQuantity', this.variantForm.get('stockQuantity')?.value?.toString());

        if (this.selectedVariantImage) {
            formData.append('VariantImage', this.selectedVariantImage);
        }

        this.productService.updateProductVariant(formData).subscribe({
            next: (res) => {
                this.isUpdatingVariant = false;
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'Variant updated successfully'
                });
                this.cancelVariantEdit();
                this.loadProductDetails();
            },
            error: (err) => {
                console.error('Error updating variant:', err);
                this.isUpdatingVariant = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to update variant'
                });
            }
        });

    }

    deleteVariant(variant: ProductVariantDto): void {
        this.confirmationService.confirm({
            message: 'Are you sure you want to delete this variant? This action cannot be undone.',
            header: 'Delete Variant',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.productService.deleteProductVariant(variant.variantId).subscribe({
                    next: (res) => {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: 'Variant deleted successfully'
                        });
                        this.loadProductDetails();
                    },
                    error: (err) => {
                        console.error('Error deleting variant:', err);
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to delete variant'
                        });
                    }
                });
            }
        });
    }

    buildVariantImageUrl(imagePath?: string): string {
        if (!imagePath) return 'assets/images/default-variant-image.png';
        if (imagePath.startsWith('http')) return imagePath;
        const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
        return `https://localhost:7087${cleanPath}`;
    }

    trackByVariantId(index: number, variant: ProductVariantDto): string {
        return variant.variantId;
    }

    markVariantFormTouched(): void {
        Object.keys(this.variantForm.controls).forEach((key) => {
            this.variantForm.get(key)?.markAsTouched();
        });
    }

    populateForm(product: ProductDetails): void {
        this.productForm.patchValue({
            name: product.name,
            description: product.description,
            price: product.price,
            discountPrice: product.discountPrice || 0,
            stockQuantity: product.stockQuantity
        });
    }

    updateProduct(): void {
        if (this.productForm.invalid) {
            this.markFormGroupTouched();
            return;
        }

        this.isUpdating = true;
        const formValue = this.productForm.value;
        const updateDto: UpdateProductDto = {
            name: formValue.name,
            description: formValue.description,
            price: formValue.price,
            discountPrice: formValue.discountPrice > 0 ? formValue.discountPrice : undefined,
            stockQuantity: formValue.stockQuantity
        };

        this.productService.updateProduct(updateDto, this.productId).subscribe({
            next: (response) => {
                this.isUpdating = false;
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'Product updated successfully'
                });
                this.loadProductDetails(); // Reload to show updated data
            },
            error: (err) => {
                console.error('Error updating product:', err);
                this.isUpdating = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to update product'
                });
            }
        });
    }

    // Image Management Methods
    onFileSelected(event: any): void {
        const file = event.target.files[0];
        if (file) {
            // Validate file size (10MB max)
            if (file.size > 10 * 1024 * 1024) {
                this.messageService.add({
                    severity: 'warn',
                    summary: 'File Too Large',
                    detail: 'Please select an image smaller than 10MB'
                });
                return;
            }

            // Validate file type
            if (!file.type.startsWith('image/')) {
                this.messageService.add({
                    severity: 'warn',
                    summary: 'Invalid File Type',
                    detail: 'Please select a valid image file'
                });
                return;
            }

            this.selectedFile = file;

            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                this.imagePreview = e.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    }

    uploadImage(): void {
        if (!this.selectedFile) return;

        this.isUploadingImage = true;
        const formData = new FormData();

        // ✅ Correct order and proper data
        formData.append('File', this.selectedFile);
        formData.append('ProductId', this.productId);
        formData.append('AltText', this.newImageAltText || 'default-text');
        formData.append('IsPrimary', this.setAsNewPrimary.toString());

        this.productService.addProductImage(formData).subscribe({
            next: (res) => {
                this.isUploadingImage = false;
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'Image uploaded successfully'
                });
                this.cancelImageSelection();
                this.loadProductDetails(); // ✅ Reload both product and images
            },
            error: (err) => {
                console.error('Error uploading image:', err);
                console.error('Error details:', err.error);
                this.isUploadingImage = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: err.error?.message || 'Failed to upload image'
                });
            }
        });
    }

    cancelImageSelection(): void {
        this.selectedFile = null;
        this.imagePreview = null;
        this.newImageAltText = '';
        this.setAsNewPrimary = false;

        // Reset file input
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
    }

    setPrimaryImage(image: ProductImageDto): void {
        this.selectedPrimaryImageId = image.imageId;

        // ✅ Update local state
        this.productImages.forEach((img) => {
            img.isPrimary = img.imageId === image.imageId;
        });

        this.productService.makeProductImagePrimary(image.imageId, this.productId).subscribe({
            next: (res) => {
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'Primary image updated successfully'
                });
            },
            error: (err) => {
                console.error('Error updating primary image:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to update primary image'
                });
            }
        });
    }

    deleteImage(image: ProductImageDto): void {
        if (this.productImages.length <= 1) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Cannot Delete',
                detail: 'Product must have at least one image'
            });
            return;
        }

        this.confirmationService.confirm({
            message: 'Are you sure you want to delete this image? This action cannot be undone.',
            header: 'Delete Image',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                // ✅ Now we have the real imageId to delete
                this.productService.deleteProductImage(image.imageId).subscribe({
                    next: (res) => {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: 'Image deleted successfully'
                        });
                        this.loadProductDetails(); // ✅ Reload to reflect changes
                    },
                    error: (err) => {
                        console.error('Error deleting image:', err);
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Failed to delete image'
                        });
                    }
                });
            }
        });
    }

    // Utility Methods
    trackByImageId(index: number, image: ProductImageDto): string {
        return image.imageId;
    }

    buildImageUrl(imagePath: string): string {
        if (!imagePath) return 'assets/images/default-product-image.png';
        if (imagePath.startsWith('http')) return imagePath;
        const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
        return `https://localhost:7087${cleanPath}`;
    }

    onImageError(event: any): void {
        event.target.src = 'assets/images/default-product-image.png';
    }

    markFormGroupTouched(): void {
        Object.keys(this.productForm.controls).forEach((key) => {
            this.productForm.get(key)?.markAsTouched();
        });
    }

    goBack(): void {
        this.router.navigate(['/manage-products']);
    }

    addVariant(){
        this.router.navigate(['/add-product-variants'], { queryParams: { productId: this.productId } });
    }
}
