import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { LayoutService } from '../service/layout.service';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { CategoryItem, CustomerServiceService } from '../../myservices/customer/customer-service.service';
import { UpdateInfoServiceService } from '../../shared/update-info-service.service';
import { AuthServiceService } from '../../myservices/auth/auth-service.service';
import { AppTopbarEmployee } from './app.topbar.employee';

export interface UserInfo {
    userId: string;
    customerId: string;
    userName: string;
    email: string;
    phoneNumber: string;
    city: string;
    district: string;
    neighborhood: string;
    postCode: string;
    address: string;
    profileImagePath?: string;
}

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [
        RouterModule, 
        CommonModule, 
        StyleClassModule, 
        IconFieldModule, 
        InputIconModule, 
        InputTextModule, 
        SelectModule, 
        FormsModule, 
        DialogModule, 
        ButtonModule, 
        AppTopbarEmployee
    ],
    template: `
        <!-- Customer Topbar -->
        <div *ngIf="!isEmployee() && !isManager()" class="bg-amazon-dark layout-topbar text-white">
            <!-- Left side - Logo and Address -->
            <div class="layout-topbar-logo-container">
                <button class="layout-menu-button layout-topbar-action text-white" (click)="layoutService.onMenuToggle()">
                    <i class="pi pi-bars bg-gray-300"></i>
                </button>
                <a class="layout-topbar-logo text-white ml-5 hover:cursor-pointer" routerLink="/customer-dashboard">
                    <img src="assets/images/logo.avif" alt="Arca Siparis Logo" class="w-8 h-8 object-contain" />
                    <span class="font-bold text-white">Arca Siparis</span>
                </a>

                <!-- Address Section -->
                <div class="address-section flex flex-col cursor-pointer ml-4 p-2 rounded transition-all duration-300" (click)="showDialog()">
                    <div class="flex items-center gap-1">
                        <i class="pi pi-map-marker text-white text-sm"></i>
                        <span class="text-sm font-semibold text-white" *ngIf="userInfo">{{ userInfo.userName }}</span>
                    </div>
                    <span class="text-xs text-gray-300" *ngIf="userInfo">{{ userInfo.city }} {{ userInfo.postCode }}</span>
                </div>
            </div>

            <div class="relative">
                <p-select [(ngModel)]="dropdownItem" [options]="dropdownItems" optionLabel="name" placeholder="All Categories" class="search-category-select" [style]="{ 'min-width': '140px' }"></p-select>
            </div>

            <div class="flex-1 max-w-4xl mx-6">
                <div class="flex items-center shadow-lg rounded-md overflow-hidden">
                    <div class="flex-1 relative">
                        <input type="text" pInputText [(ngModel)]="searchText" placeholder="Search products..." class="w-full h-11 px-4 pr-10 border-0 focus:ring-2 focus:ring-orange-400 outline-none text-gray-900" style="border-radius: 0;"
                        (keydown.enter)="onSearch()" />
                        <!-- Clear Button -->
                        <button 
                            *ngIf="searchText && searchText.length > 0"
                            (click)="clearSearch()"
                            class="absolute right-2 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-gray-300 hover:bg-gray-400 rounded-full flex items-center justify-center transition-colors border-0 outline-none"
                            type="button"
                        >
                            <i class="pi pi-times text-gray-600 text-xs"></i>
                        </button>
                    </div>

                    <button
                        (click)="onSearch()"
                        class="h-11 px-8 bg-orange-400 hover:bg-orange-500 transition-colors flex items-center justify-center border-0 outline-none shadow-md"
                        style="border-top-right-radius: 4px; border-bottom-right-radius: 4px;"
                    >
                        <i class="pi pi-search text-gray-900 font-bold" style="font-size: 18px;"></i>
                    </button>
                </div>
            </div>

            <!-- Right side - Navigation Items -->
            <div class="flex items-center gap-1 ml-auto">
                <!-- Siparişlerim -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToMyOrders()">
                    <i class="pi pi-box text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">My Orders</span>
                </div>

                <!-- Shopping Cart -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 relative h-12 min-w-16" (click)="goToBasket()">
                    <i class="pi pi-shopping-cart text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium">Basket</span>
                    <!-- Cart item count badge -->

                    <span *ngIf="basketItems > 0" class="absolute -top-1 -right-1 bg-orange-400 text-gray-800 text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shadow-md text-center">{{ basketItems }}</span>
                </div>

                <!-- Profile Dropdown -->
                <div class="relative profile-dropdown">
                    <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-16" (click)="toggleProfileMenu()">
                        <i class="pi pi-user text-white text-base mb-1"></i>
                        <div class="flex items-center gap-1">
                            <span class="text-xs text-white font-medium whitespace-nowrap">{{ userInfo?.userName || 'Profile' }}</span>
                            <i class="pi pi-angle-down text-white text-xs"></i>
                        </div>
                    </div>

                    <!-- Profile Dropdown Menu -->
                    <div *ngIf="showProfileMenu" class="absolute right-0 top-full mt-2 bg-white rounded-lg shadow-xl border border-gray-200 min-w-64 z-50">
                        <!-- User Info Header -->
                        <div class="p-4 border-b border-gray-200 bg-gray-50 rounded-t-lg">
                            <div class="flex items-center gap-3">
                                <div class="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                                    <i *ngIf="profileImageUrl == '' " class="pi pi-user text-gray-600 text-lg"></i>
                                    <img *ngIf="profileImageUrl" [src]="profileImageUrl" alt="Profile" class="w-full h-full object-cover rounded-full">
                                </div>
                                <div>
                                    <div class="font-semibold text-gray-900">{{ userInfo?.userName }}</div>
                                    <div class="text-sm text-gray-600">{{ userInfo?.email }}</div>
                                    <div class="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                        <i class="pi pi-map-marker"></i>
                                        {{ userInfo?.city }}, {{ userInfo?.district }}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Menu Items -->
                        <div class="py-2">
                            <button class="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                            (click)="goToProfile()">
                                <i class="pi pi-user text-gray-600"></i>
                                <span class="text-gray-800">My Profile</span>
                             </button>
                            <button class="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                            (click)="goToMyOrders()">
                                <i class="pi pi-box text-gray-600"></i>
                                <span class="text-gray-800">My Orders</span>
                            </button>
                            <button class="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors">
                                <i class="pi pi-cog text-gray-600"></i>
                                <span class="text-gray-800">Settings</span>
                            </button>
                            <hr class="my-2" />
                            <button (click)="logout()" class="w-full text-left px-4 py-3 hover:bg-red-50 flex items-center gap-3 transition-colors text-red-600">
                                <i class="pi pi-sign-out text-red-600"></i>
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Logout Button -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-16" (click)="logout()">
                    <i class="pi pi-sign-out text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium">Logout</span>
                </div>
            </div>

            <!-- Address Dialog -->
            <p-dialog header="Current Address" [(visible)]="visible" [style]="{ width: '30rem' }">
                <div class="mb-4">
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <div class="flex items-start gap-2">
                            <i class="pi pi-map-marker text-blue-600 text-lg mt-1"></i>
                            <div class="flex-1">
                                <div class="text-sm text-gray-600 mb-1">Deliver to</div>
                                <div class="font-semibold text-gray-900 mb-2">{{ userInfo?.userName }}</div>
                                <div class="text-sm text-gray-800 leading-relaxed">
                                    <div>{{ userInfo?.address }}</div>
                                    <div>{{ userInfo?.neighborhood }}, {{ userInfo?.district }}</div>
                                    <div>{{ userInfo?.city }} {{ userInfo?.postCode }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="text-center">
                        <p-button label="Update Address" icon="pi pi-pencil" styleClass="w-full" severity="info" (onClick)="updateAddress()"></p-button>
                    </div>
                </div>
                <div class="flex justify-content-end gap-2 mt-4">
                    <p-button label="Close" severity="secondary" (onClick)="visible = false"></p-button>
                </div>
            </p-dialog>
        </div>
        
        <!-- Employee Topbar -->
        <app-topbar-employee *ngIf="isEmployee() || isManager()"></app-topbar-employee>
    `,
    styles: [
        `
            .bg-amazon-dark {
                background-color: #232f3e;
            }

            .layout-topbar {
                display: flex;
                align-items: center;
                padding: 0.75rem 1rem;
                min-height: 64px;
                gap: 1rem;
            }

            .layout-topbar-logo-container {
                display: flex;
                align-items: center;
                min-width: 280px;
            }

            .layout-topbar-logo {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                text-decoration: none;
                font-size: 1.25rem;
            }

            /* Address section hover effect */
            .address-section:hover {
                background-color: rgba(255, 255, 255, 0.1);
                box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            }

            /* Navigation items - Always visible with proper styling */
            .nav-item {
                border: 1px solid transparent;
                color: white !important;
            }

            .nav-item:hover {
                background-color: rgba(255, 255, 255, 0.1);
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
                border-color: rgba(255, 255, 255, 0.2);
                transform: translateY(-1px);
            }

            .nav-item i {
                color: white !important;
            }

            .nav-item span {
                color: white !important;
                display: block !important;
            }

            /* Search input clear button */
            .search-input-container {
                position: relative;
            }

            .clear-button {
                position: absolute;
                right: 8px;
                top: 50%;
                transform: translateY(-50%);
                z-index: 10;
            }

            /* Search bar styling */
            :host ::ng-deep .search-category-select .p-select {
                border-top-left-radius: 4px;
                border-bottom-left-radius: 4px;
                border-top-right-radius: 0;
                border-bottom-right-radius: 0;
                height: 44px;
                background-color: #f3f4f6;
            }

            :host ::ng-deep .search-category-select .p-select-label {
                padding: 0.75rem;
                font-size: 0.875rem;
                font-weight: 500;
            }

            .profile-dropdown {
                position: relative;
            }

            /* Responsive adjustments */
            @media (max-width: 1024px) {
                .layout-topbar {
                    gap: 0.5rem;
                }

                .layout-topbar-logo-container {
                    min-width: 240px;
                }

                .nav-item span {
                    display: none !important;
                }

                .nav-item {
                    padding: 0.5rem !important;
                    min-width: 12px !important;
                }
            }
        `
    ]
})
export class AppTopbar implements OnInit {
    items!: MenuItem[];
    categories: CategoryItem[] = [];
    userInfo?: UserInfo;
    showProfileMenu: boolean = false;
    profileImageUrl?: string = '';
    basketItems: number = 0;

    constructor(
        public layoutService: LayoutService,
        private customerService: CustomerServiceService,
        private router: Router,
        private updateInfoService: UpdateInfoServiceService,
        private authService: AuthServiceService
    ) {}

    ngOnInit() {
        if (this.isEmployee()){
            return;
        }

        if (this.isManager()) {
            return;
        }

        // Initialize with empty array including "All Categories" option
        this.dropdownItems = [{ name: 'All Categories', categoryId: '' }];

        this.customerService.categories$.subscribe({
            next: (categories: CategoryItem[]) => {
                this.categories = categories;
                // Always include "All Categories" as first option
                this.dropdownItems = [{ name: 'All Categories', categoryId: '' }, ...categories];
                console.log('Dropdown Items updated:', this.dropdownItems);
            },
            error: (err: any) => {
                console.error('Error fetching categories:', err);
            }
        });

        this.customerService.getUserInfo().subscribe({
            next: (res: UserInfo) => {
                this.userInfo = res;
                if (this.userInfo.profileImagePath) 
                    this.profileImageUrl = `https://localhost:7087${this.userInfo.profileImagePath}`;
            },
            error: (err: any) => {
                console.log('Error fetching user info:', err);
            }
        });

        this.getBasketQuantity();

        this.updateInfoService.addressUpdate$.subscribe(() => {
            this.refreshUserInfo();
        });

        this.updateInfoService.basketQuantity$.subscribe(() => {
            this.getBasketQuantity();
        });

        // Close profile menu when clicking outside
        document.addEventListener('click', (event) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.profile-dropdown')) {
                this.showProfileMenu = false;
            }
        });
    }

    toggleProfileMenu() {
        this.showProfileMenu = !this.showProfileMenu;
    }

    logout() {
        this.showProfileMenu = false;
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    dropdownItems: CategoryItem[] = [];
    dropdownItem?: CategoryItem;
    visible: boolean = false;
    searchText: string = '';

    showDialog() {
        this.visible = true;
    }

    clearSearch() {
        this.searchText = '';
    }

    goToProfile() {
        this.showProfileMenu = false; 
        this.router.navigateByUrl('/update-profile');
    }

    goToMyOrders() {
        this.showProfileMenu = false; 
        this.router.navigate(['/my-orders'], { queryParams: { customerId: this.userInfo.customerId } });
    }

    goToBasket() {
        this.showProfileMenu = false; 
        this.router.navigateByUrl('/basket-page');
    }

    onSearch() {
        if (!this.dropdownItem && !this.searchText) {
            return;
        }
        this.router.navigate(['/list-products'], {
            queryParams: {
                categoryId: this.dropdownItem?.categoryId,
                searchText: this.searchText
            }
        });
    }

    updateAddress() {
        this.visible = false;
        this.showProfileMenu = false; 
        this.router.navigateByUrl('/update-address');
    }

    refreshUserInfo() {
        this.customerService.getUserInfo().subscribe({
            next: (res: UserInfo) => {
                this.userInfo = res;
            },
            error: (err: any) => {
                console.log('Error fetching user info:', err);
            }
        });
    }

    getBasketQuantity() {
        this.customerService.getBasketItemCount().subscribe({
            next: (res) => {
                this.basketItems = res.basketQuantity || 0; 
            },
            error: (err) => {
                console.log('Error fetching basket item count:', err);
            }
        });
    }

    isEmployee(): boolean {
        try {
            return this.authService.isEmployee();
        } catch (error) {
            return false;
        }
    }

    isManager(): boolean {
        try {
            return this.authService.isManager();
        } catch (error) {
            return false;
        }
    }

}
