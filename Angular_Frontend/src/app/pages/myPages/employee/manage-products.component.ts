import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ToolbarModule } from 'primeng/toolbar';
import { DialogModule } from 'primeng/dialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { CategoryView } from '../../dashboard/customer-dashboard';
import { CustomerServiceService } from '../../../myservices/customer/customer-service.service';
import { EmployeeService } from '../../../myservices/employee/employee.service';
import { FilteredProducts, RelatedVariants } from '../customer/list-products.component';
import { ProductsService } from '../../../myservices/products/products-service';

interface CategoryWithProducts extends CategoryView {
    products: ProductWithVariants[];
    expanded: boolean;
    loading: boolean;
    productCount: number;
}

interface ProductWithVariants extends FilteredProducts {
    variants: RelatedVariants[];
    showVariants: boolean;
    loadingVariants: boolean;
    variantCount?: number;
}

@Component({
    selector: 'app-manage-products',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonModule, CardModule, TableModule, TagModule, ToastModule, ConfirmDialogModule, InputTextModule, DropdownModule, ToolbarModule, DialogModule],
    template: `
        <p-toast></p-toast>
        <p-confirmDialog></p-confirmDialog>

        <div class="min-h-screen bg-gray-50 p-6">
            <div class="max-w-full mx-auto">
                <!-- Header -->
                <div class="flex justify-between items-center mb-8">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-900 mb-2">
                            <img src="assets/images/box.png" class="w-10 h-10 inline-block mr-3" />
                            Manage Products
                        </h1>
                        <p class="text-gray-600">Organize and manage your product catalog by categories</p>
                    </div>
                    <div class="flex gap-3">
                        <p-button label="Add New Product" icon="pi pi-plus" (onClick)="navigateToAddProduct()" severity="success"> </p-button>
                        <p-button label="Refresh" icon="pi pi-refresh" (onClick)="loadCategories()" severity="secondary" [outlined]="true"> </p-button>
                    </div>
                </div>

                <!-- Search and Filters -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                    <div class="flex items-center gap-4 mb-4">
                        <div class="relative flex flex-grow min-w-[250px]  shadow-lg rounded-md ">
                            <input
                                type="text"
                                pInputText
                                [(ngModel)]="searchText"
                                placeholder="Search categories, products, or IDs..."
                                class="w-full h-11 px-4 pr-10 border-0 focus:ring-2 focus:ring-orange-400 outline-none text-gray-900"
                                style="border-radius: 0;"
                                (keydown.enter)="onSearch()"
                                (input)="onSearchInput()"
                            />
                            <!-- Clear Button -->
                            <button
                                *ngIf="searchText && searchText.length > 0"
                                (click)="clearSearch()"
                                class="absolute right-2 mr-20 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-gray-300 hover:bg-gray-400 rounded-full flex items-center justify-center transition-colors border-0 outline-none"
                                type="button"
                            >
                                <i class="pi pi-times text-gray-600 text-xs"></i>
                            </button>

                            <button
                                (click)="onSearch()"
                                class="h-11 px-8 bg-slate-400 hover:bg-slate-500 transition-colors flex items-center justify-center border-0 outline-none shadow-md"
                                style="border-top-right-radius: 4px; border-bottom-right-radius: 4px;"
                            >
                                <i class="pi pi-search text-gray-900 font-bold" style="font-size: 18px;"></i>
                            </button>
                        </div>

                        <div class="flex gap-2">
                            <p-button label="Expand All" icon="pi pi-angle-down" (onClick)="expandAll()" size="small" severity="secondary" [outlined]="true"> </p-button>
                            <p-button label="Collapse All" icon="pi pi-angle-up" (onClick)="collapseAll()" size="small" severity="secondary" [outlined]="true"> </p-button>
                        </div>
                    </div>

                    <!-- Loading State -->
                    <div *ngIf="isLoading" class="flex justify-center items-center py-20">
                        <div class="text-center">
                            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                            <p class="text-gray-600">Loading categories and products...</p>
                        </div>
                    </div>

                    <!-- Categories with Products -->
                    <div *ngIf="!isLoading" class="space-y-4">
                        <div *ngFor="let category of filteredCategories; trackBy: trackByCategory" class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <!-- Category Header -->
                            <div class="p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors" (click)="toggleCategory(category)">
                                <div class="flex items-center justify-between">
                                    <div class="flex items-center gap-4">
                                        <div class="relative">
                                            <img [src]="getCategoryImage(category)" class="w-12 h-12 object-cover rounded-lg border border-gray-300" [alt]="category.categoryName" (error)="onImageError($event)" />
                                        </div>
                                        <div>
                                            <h3 class="text-lg font-semibold text-gray-900 mb-1">
                                                {{ category.name }}
                                            </h3>
                                            <p class="text-sm text-gray-600">{{ category.productCount != null ? '' : '0' }} {{ category.productCount }} products</p>
                                        </div>
                                        <div class="flex mt-auto">
                                            <p class="text-sm text-gray-700 font-semibold">Category Id: {{ category.categoryId }}</p>
                                        </div>
                                    </div>

                                    <div class="flex items-center gap-3">
                                        <p-tag [value]="category.productCount >= 1 ? category.productCount + ' products' : 'No products'" severity="info" [rounded]="true"> </p-tag>

                                        <div class="flex items-center gap-2">
                                            <div *ngIf="category.loading" class="animate-spin rounded-full h-5 w-5 border-b-2 border-green-600"></div>
                                            <i class="pi transition-transform duration-200" [ngClass]="category.expanded ? 'pi-chevron-up' : 'pi-chevron-down'"> </i>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Products Table -->
                            <div *ngIf="category.expanded" class="transition-all duration-300 ease-in-out">
                                <div *ngIf="category.products && category.products.length > 0; else noProducts">
                                    <p-table
                                        [value]="category.products"
                                        [paginator]="true"
                                        [rows]="10"
                                        [showCurrentPageReport]="true"
                                        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} products"
                                        [tableStyle]="{ 'min-width': '50rem' }"
                                        styleClass="p-datatable-sm"
                                    >
                                        <ng-template pTemplate="header">
                                            <tr>
                                                <th style="width: 3rem"></th>
                                                <th style="width: 8rem">Image</th>
                                                <th>Product ID</th>
                                                <th>Name</th>
                                                <th>Price</th>
                                                <th>Stock</th>
                                                <th>Status</th>
                                                <th>Created</th>
                                                <th>Updated</th>
                                                <th>Variants</th>
                                                <th style="width: 12rem">Actions</th>
                                            </tr>
                                        </ng-template>

                                        <ng-template pTemplate="body" let-product let-rowIndex="rowIndex">
                                            <tr>
                                                <td>{{ rowIndex + 1 }}</td>
                                                <td>
                                                    <img [src]="getProductImage(product)" class="w-12 h-12 object-cover rounded border border-gray-300" [alt]="product.name" (error)="onImageError($event)" />
                                                </td>

                                                <td>
                                                    <span class="relative group font-mono text-xs bg-gray-100 px-2 py-1 rounded hover:bg-gray-300 hover:cursor-pointer" (click)="copyToClipboard(product.productId)">
                                                        {{ product.productId.substring(0, 8) }}...
                                                        <span
                                                            class="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block
                                                                     bg-black text-white text-[10px] px-2 py-1 rounded shadow-lg whitespace-nowrap z-10"
                                                        >
                                                            {{ product.productId }}
                                                        </span>
                                                        <span
                                                            class="absolute top-full left-1/2 -translate-x-1/2 mt-1 hidden group-hover:block
                                                                     bg-gray-700 bg-opacity-70 text-white text-[8px] px-2 py-1 rounded shadow-lg whitespace-nowrap z-10"
                                                        >
                                                            Click to copy
                                                        </span>
                                                    </span>
                                                </td>

                                                <td>
                                                    <div>
                                                        <div class="font-medium text-gray-900">{{ product.name }}</div>
                                                        <div class="text-sm text-gray-500 line-clamp-1">{{ product.description }}</div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div class="flex flex-col">
                                                        <span class="font-semibold text-green-600"> \${{ (product.discountPrice || product.price).toFixed(2) }} </span>
                                                        <span *ngIf="product.discountPrice && product.discountPrice < product.price" class="text-xs text-gray-400 line-through"> \${{ product.price.toFixed(2) }} </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <p-tag [value]="product.stockQuantity + ' units'" [severity]="getStockSeverity(product.stockQuantity)"> </p-tag>
                                                </td>
                                                <td>
                                                    <p-tag [value]="product.isActive ? 'Active' : 'Inactive'" [severity]="product.isActive ? 'success' : 'danger'"> </p-tag>
                                                </td>
                                                <td>
                                                    <span class="text-sm text-gray-600">
                                                        {{ formatDate(product.createdDateTime) }}
                                                    </span>
                                                </td>
                                                 <td>
                                                    <span class="text-sm text-gray-600">
                                                        {{ formatDate(product.lastUpdatedDateTime) }}
                                                    </span>
                                                </td>
                                                <td>
                                                    <p-button icon="pi pi-list" [label]="getProductVariantsCount(product) + ' variants'" (onClick)="toggleProductVariants(product)" size="small" severity="secondary" [outlined]="true"> </p-button>
                                                </td>
                                                <td>
                                                    <div class="flex gap-1">
                                                        <p-button icon="pi pi-pencil" (onClick)="editProduct(product.productId)" size="small" severity="info" [outlined]="true" pTooltip="Edit Product"> </p-button>

                                                        <p-button
                                                            [icon]="product.isActive ? 'pi pi-eye-slash' : 'pi pi-eye'"
                                                            [severity]="product.isActive ? 'warn' : 'success'"
                                                            (onClick)="toggleProductStatus(product)"
                                                            size="small"
                                                            [outlined]="true"
                                                            [pTooltip]="product.isActive ? 'Deactivate' : 'Activate'"
                                                        >
                                                        </p-button>

                                                        <p-button icon="pi pi-trash" (onClick)="deleteProduct(product)" size="small" severity="danger" [outlined]="true" pTooltip="Delete Product"> </p-button>
                                                    </div>
                                                </td>
                                            </tr>

                                            <!-- Product Variants Row -->
                                            <tr *ngIf="shouldShowVariants(product)">
                                                <td colspan="10" class="!p-0">
                                                    <div class="bg-gray-50 border-t border-gray-200">
                                                        <div *ngIf="product.loadingVariants" class="p-4 text-center">
                                                            <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto mb-2"></div>
                                                            <span class="text-sm text-gray-600">Loading variants...</span>
                                                        </div>

                                                        <div *ngIf="!product.loadingVariants && product.variants && product.variants.length > 0" class="p-4">
                                                            <h4 class="font-medium text-gray-900 mb-3 flex items-center">
                                                                <i class="pi pi-tags mr-2"></i>
                                                                Product Variants - {{ product.variants.length }}
                                                            </h4>
                                                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                                <div *ngFor="let variant of product.variants" class="bg-white rounded border border-gray-200 p-3">
                                                                    <div class="flex justify-between items-start mb-2">
                                                                        <div class="text-sm font-medium text-gray-900">Variant {{ variant.variantId }}</div>
                                                                        <p-tag [value]="variant.stockQuantity + ' stock'" [severity]="getStockSeverity(variant.stockQuantity || 0)" size="small"> </p-tag>
                                                                    </div>
                                                                    <div class="space-y-1 text-sm">
                                                                        <div *ngIf="variant.color" class="flex items-center gap-2">
                                                                            <span class="text-gray-600">Color:</span>
                                                                            <div class="flex items-center gap-1">
                                                                                <div class="w-4 h-4 rounded-full border border-gray-300" [ngStyle]="{ 'background-color': getColorValue(variant.color) }"></div>
                                                                            </div>
                                                                        </div>
                                                                        <div *ngIf="variant.size" class="flex items-start">
                                                                            <span class="text-gray-600">Size:</span>
                                                                            <span class="font-medium ml-3">{{ variant.size }}</span>
                                                                        </div>
                                                                        <div class="flex items-start">
                                                                            <span class="text-gray-600">Sold:</span>
                                                                            <span class="font-medium ml-3">{{ variant.soldQuantity || 0 }}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div *ngIf="!product.loadingVariants && (!product.variants || product.variants.length === 0)" class="p-4 text-center text-gray-500">
                                                            <i class="pi pi-info-circle mr-2"></i>
                                                            No variants found for this product
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        </ng-template>
                                    </p-table>
                                </div>

                                <ng-template #noProducts>
                                    <div class="p-8 text-center text-gray-500">
                                        <i class="pi pi-box text-4xl mb-4"></i>
                                        <h4 class="text-lg font-medium mb-2">No products in this category</h4>
                                        <p class="text-sm">Add your first product to get started</p>
                                        <p-button label="Add Product" icon="pi pi-plus" (onClick)="navigateToAddProduct()" size="small" severity="success" class="mt-4"> </p-button>
                                    </div>
                                </ng-template>
                            </div>
                        </div>

                        <!-- No Categories Found -->
                        <div *ngIf="filteredCategories.length === 0" class="text-center py-20">
                            <i class="pi pi-folder-open text-6xl text-gray-300 mb-4"></i>
                            <h2 class="text-2xl font-semibold text-gray-900 mb-2">No categories found</h2>
                            <p class="text-gray-600 mb-4">Start by creating your first product category</p>
                            <p-button label="Add Category" icon="pi pi-plus" (onClick)="navigateToAddCategory()" severity="success"> </p-button>
                        </div>
                    </div>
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
                border-bottom: 1px solid #e5e7eb;
                color: #374151;
                font-weight: 600;
                font-size: 0.875rem;
                padding: 1rem 0.75rem;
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

            :host ::ng-deep .p-paginator {
                border: none;
                border-top: 1px solid #e5e7eb;
                background: #f9fafb;
                padding: 1rem;
            }

            .line-clamp-1 {
                display: -webkit-box;
                -webkit-line-clamp: 1;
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
        `
    ],
    providers: [MessageService, ConfirmationService]
})
export class ManageProductsComponent implements OnInit {
    categories: CategoryView[] = [];
    filteredCategories: CategoryWithProducts[] = [];
    allLoadedCategories: CategoryWithProducts[] = []; // ✅ Store all loaded data
    searchText: string = '';
    isLoading: boolean = false;

    constructor(
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private router: Router,
        private productService: ProductsService
    ) {}

    ngOnInit(): void {
        this.loadCategories();
    }

    trackByCategory(index: number, category: CategoryWithProducts): string {
        return category.categoryId;
    }

    loadCategories() {
        this.isLoading = true;
        this.productService.getAllCategories().subscribe({
            next: (categories) => {
                this.categories = categories;
                this.allLoadedCategories = categories.map((cat) => ({
                    ...cat,
                    products: [],
                    expanded: false,
                    loading: false,
                    productCount: 0
                }));
                this.filteredCategories = [...this.allLoadedCategories]; // ✅ Copy to filtered
                this.loadProductCounts();
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading categories:', err);
                this.isLoading = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load categories'
                });
            }
        });
    }

    loadProductCounts() {
        this.allLoadedCategories.forEach((category) => {
            this.productService.getFilteredProducts(category.categoryId, '').subscribe({
                next: (products) => {
                    category.productCount = products.length;
                    // ✅ Update filtered categories too
                    const filteredCategory = this.filteredCategories.find(c => c.categoryId === category.categoryId);
                    if (filteredCategory) {
                        filteredCategory.productCount = products.length;
                    }
                },
                error: (err) => {
                    console.error(`Error loading products for category ${category.categoryId}:`, err);
                    category.productCount = 0;
                }
            });
        });
    }

    toggleCategory(category: CategoryWithProducts) {
        if (category.expanded) {
            category.expanded = false;
        } else {
            category.expanded = true;
            if (category.products.length === 0) {
                this.loadCategoryProducts(category);
            }
        }
    }

    loadCategoryProducts(category: CategoryWithProducts) {
        category.loading = true;
        this.productService.getFilteredProducts(category.categoryId, '').subscribe({
            next: (products) => {
                const mappedProducts = products.map(
                    (p) =>
                        ({
                            ...p,
                            showVariants: false,
                            variants: [],
                            loadingVariants: false,
                            variantCount: 0,
                            primaryImagePath: this.buildImageUrl(p.primaryImagePath)
                        }) as ProductWithVariants
                );
                
                // ✅ Update both allLoadedCategories and filteredCategories
                category.products = mappedProducts;
                const allCategory = this.allLoadedCategories.find(c => c.categoryId === category.categoryId);
                if (allCategory) {
                    allCategory.products = [...mappedProducts];
                }

                category.products.forEach(product => {
                    this.loadVariantCounts(product);
                });
                category.loading = false;

                // ✅ Apply search filter if search is active
                if (this.searchText.trim()) {
                    this.applySearch();
                }
            },
            error: (err) => {
                console.error('Error loading category products:', err);
                category.loading = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load products for this category'
                });
            }
        });
    }

    loadVariantCounts(product: ProductWithVariants) {
        this.productService.getVariantCounts(product.productId).subscribe(res => {
            product.variantCount = res;
        });
    }

    toggleProductVariants(product: ProductWithVariants) {
        if (product.showVariants) {
            product.showVariants = false;
        } else {
            product.showVariants = true;
            if (product.variantCount > 0) {
                this.loadProductVariants(product);
            }
        }
    }

    loadProductVariants(product) {
        console.log('Loading variants method called ')
        product.loadingVariants = true;
        this.productService.getProductVariants(product.productId).subscribe({
            next: (variants) => {
                product.variants = variants;
                product.loadingVariants = false;
            },
            error: (err) => {
                console.error('Error loading product variants:', err);
                product.loadingVariants = false;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load product variants'
                });
            }
        });
    }

    shouldShowVariants(product: ProductWithVariants): boolean {
        return product.showVariants;
    }

    getProductVariantsCount(product: ProductWithVariants): number {
        return product.variantCount || 0;
    }

    toggleProductStatus(product: FilteredProducts) {
        const action = product.isActive ? 'deactivate' : 'activate';

        this.confirmationService.confirm({
            message: `Are you sure you want to ${action} this product?`,
            header: `${action.charAt(0).toUpperCase() + action.slice(1)} Product`,
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
               this.productService.deReActivateProduct(product.productId).subscribe({
                   next: (res) => {
                       product.isActive = !product.isActive;
                       this.messageService.add({
                           severity: 'success',
                           summary: 'Success',
                           detail: `Product ${action}d successfully`
                       });
                   },
                   error: (err) => {
                       console.error('Error toggling product status:', err);
                       this.messageService.add({
                           severity: 'error',
                           summary: 'Error',
                           detail: `Failed to ${action} product`
                       });
                   }
               });
            }
        });
    }

    deleteProduct(product: FilteredProducts) {
        this.confirmationService.confirm({
            message: 'Are you sure you want to delete this product? This action cannot be undone.',
            header: 'Delete Product',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
               this.productService.deleteProduct(product.productId).subscribe({
                   next: (res) => {
                       // Remove product from the category
                       this.filteredCategories.forEach(category => {
                           category.products = category.products.filter(p => p.productId !== product.productId);
                           category.productCount = category.products.length;
                       });
                       this.messageService.add({
                           severity: 'success',
                           summary: 'Success',
                           detail: 'Product deleted successfully'
                       });
                   },
                   error: (err) => {
                       console.error('Error deleting product:', err);
                       this.messageService.add({
                           severity: 'error',
                           summary: 'Error',
                           detail: 'Failed to delete product'
                       });
                   }
               });
            }
        });
    }

    editProduct(productId: string) {
        this.router.navigate(['/update-product'], { queryParams: { productId } });
    }

    navigateToAddProduct() {
        this.router.navigate(['/add-new-product']);
    }

    navigateToAddCategory() {
        this.router.navigate(['/employee/create-category']);
    }

    copyToClipboard(value: string) {
        navigator.clipboard.writeText(value).then(() => {
            console.log('Copied:', value);
        });
    }

    expandAll() {
        this.filteredCategories.forEach((category) => {
            if (!category.expanded) {
                category.expanded = true;
                if (category.products.length === 0) {
                    this.loadCategoryProducts(category);
                }
            }
        });
    }

    collapseAll() {
        this.filteredCategories.forEach((category) => {
            category.expanded = false;
            category.products.forEach((product) => {
                product.showVariants = false;
            });
        });
    }

    // ✅ Simple search implementation
    onSearch() {
        this.applySearch();
    }

    applySearch() {
        if (!this.searchText.trim()) {
            // ✅ Reset to show all categories
            this.filteredCategories = this.allLoadedCategories.map(cat => ({
                ...cat,
                products: [...cat.products] // Copy products array
            }));
            return;
        }

        const searchTerm = this.searchText.toLowerCase().trim();
        
        // ✅ Filter categories and their products
        this.filteredCategories = this.allLoadedCategories
            .map(category => {
                // ✅ Check if category name or ID matches
                const categoryMatches = 
                    category.name.toLowerCase().includes(searchTerm) ||
                    category.categoryId.toLowerCase().includes(searchTerm);

                // ✅ Filter products within this category
                const filteredProducts = category.products.filter(product =>
                    product.name.toLowerCase().includes(searchTerm) ||
                    product.productId.toLowerCase().includes(searchTerm) ||
                    (product.description && product.description.toLowerCase().includes(searchTerm))
                );

                // ✅ Return category if it matches OR has matching products
                if (categoryMatches || filteredProducts.length > 0) {
                    return {
                        ...category,
                        products: categoryMatches ? [...category.products] : filteredProducts,
                        productCount: categoryMatches ? category.products.length : filteredProducts.length,
                        expanded: filteredProducts.length > 0 ? true : category.expanded // ✅ Auto-expand if has results
                    };
                }
                return null;
            })
            .filter(category => category !== null) as CategoryWithProducts[];
    }

    clearSearch() {
        this.searchText = '';
        this.applySearch(); // ✅ Reset the filter
    }

    // ✅ Add real-time search (optional)
    onSearchInput() {
        // ✅ Filter as user types (with small delay)
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            this.applySearch();
        }, 300);
    }

    private searchTimeout: any;

    getCategoryImage(category: CategoryView): string {
        return this.buildImageUrl(category.imagePath);
    }

    getProductImage(product: FilteredProducts): string {
        return this.buildImageUrl(product.primaryImagePath);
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

    onImageError(event: any) {
        event.target.src = 'assets/images/default-product-image.png';
    }

    getStockSeverity(stock: number): 'success' | 'warning' | 'danger' | 'info' {
        if (stock >= 10) return 'success';
        if (stock >= 5) return 'info';
        if (stock > 0) return 'warning';
        return 'danger';
    }

    getColorValue(color: string): string {
        const colorMap: { [key: string]: string } = {
            red: '#ef4444',
            blue: '#3b82f6',
            green: '#10b981',
            yellow: '#f59e0b',
            purple: '#8b5cf6',
            pink: '#ec4899',
            black: '#000000',
            white: '#ffffff',
            gray: '#6b7280',
            grey: '#6b7280',
            brown: '#92400e',
            orange: '#f97316'
        };
        return colorMap[color.toLowerCase()] || color.toLowerCase();
    }

    formatDate(dateString: string | undefined): string {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return 'Invalid Date';
        }
    }
}
