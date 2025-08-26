import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
import { AuthServiceService } from '../../myservices/auth/auth-service.service';
import { EmployeeService } from '../../myservices/employee/employee.service';
import { UpdateInfoServiceService } from '../../shared/update-info-service.service';

export interface EmployeeInfo {
    userId: string;
    employeeId: string;
    userName: string;
    email: string;
    profileImagePath?: string;
    phoneNumber?: string;
    address?: string;
    position?: string;
    department?: string;
    hireDate?: Date;
    isActive?: boolean;
}

@Component({
    selector: 'app-topbar-employee',
    standalone: true,
    imports: [RouterModule, CommonModule, StyleClassModule, IconFieldModule, InputIconModule, InputTextModule, SelectModule, FormsModule, DialogModule, ButtonModule],
    template: `
        <div class="bg-employee-dark layout-topbar text-white">
            <!-- Logo and Menu Button -->
            <div class="layout-topbar-logo-container">
                <button class="layout-menu-button layout-topbar-action text-white" (click)="layoutService.onMenuToggle()">
                    <i class="pi pi-bars text-white"></i>
                </button>
                <a class="layout-topbar-logo text-white ml-5 hover:cursor-pointer" routerLink="/statistics">
                    <img src="assets/images/logo.avif" alt="Arca Siparis Logo" class="w-8 h-8 ml-5 object-contain" />
                    <span class="font-bold text-white">Arca Siparis</span>
                    <div *ngIf="isEmployee">
                        <span class="text-sm bg-yellow-500 text-black font-semibold px-2 py-1 rounded-full ml-7">EMPLOYEE</span>
                    </div>
                    <div *ngIf="isManager">
                        <span class="text-base bg-slate-400 text-stone-900 font-extrabold px-2 py-1 rounded-full ml-2">MANAGER</span>
                    </div>
                </a>
            </div>

            <!-- ✅ Evenly Distributed Navigation Items -->
            <div class="flex-1 flex items-center justify-evenly px-4">
                <!-- Employee Panel Info -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20">
                    <div class="flex items-center gap-2">
                        <i *ngIf="isEmployee" class="pi pi-briefcase" style="font-size: 21px !important; color: #fbbf24 !important;"></i>
                        <img *ngIf="isManager" src="assets/images/manager.png" class="w-10 h-10" />
                    </div>
                    <span class="text-xs text-yellow-300 text-center" style="font-size: 13px !important; color: #fbab14 !important" *ngIf="employeeInfo">{{ employeeInfo.position }}</span>
                </div>

                <!-- Reports -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToReports()">
                    <i class="pi pi-chart-scatter text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">Reports</span>
                </div>

                <!-- New Customer -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToNewCustomer()">
                    <i class="pi pi-user-plus text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">New Customer</span>
                </div>

                <!-- Office Meetings -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20 relative" (click)="goToMeetings()">
                    <i class="pi pi-comments text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">Meetings</span>
                    <div *ngIf="notificationsCount > 0" class="absolute -top-1 right-1 bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center font-bold animate-pulse px-1">
                        {{ notificationsCount > 99 ? '99+' : notificationsCount }}
                    </div>
                </div>

                <!-- Daily Activities -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToActivity()">
                    <i class="pi pi-address-book text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">Activities</span>
                </div>

                <!-- New Product -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToNewProduct()">
                    <i class="pi pi-plus-circle text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">New Product</span>
                </div>

                <!-- New Category -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToNewCategory()">
                    <i class="pi pi-tags text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">Category</span>
                </div>

                <!-- Product Variants -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToProductVariants()">
                    <i class="pi pi-sitemap text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">Variants</span>
                </div>

                <!-- Orders Management -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToOrdersManagement()">
                    <i class="pi pi-list text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">Orders</span>
                </div>

                <!-- Manage Products -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToManageProducts()">
                    <i class="pi pi-database text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">Manage Products</span>
                </div>

                <!-- Employees (Manager Only) -->
                <div *ngIf="isManager" class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-20" (click)="goToEmployees()">
                    <i class="pi pi-users text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium whitespace-nowrap">Employees</span>
                </div>
            </div>

            <!-- Right side - Profile and Logout -->
            <div class="flex items-center gap-2">
                <!-- Profile Dropdown -->
                <div class="relative profile-dropdown" *ngIf="isEmployee">
                    <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-16" (click)="toggleProfileMenu()">
                        <i class="pi pi-user text-white text-base mb-1"></i>
                        <div class="flex items-center gap-1">
                            <span class="text-xs text-white font-medium whitespace-nowrap">{{ employeeInfo?.userName || 'Profile' }}</span>
                            <i class="pi pi-angle-down text-white text-xs"></i>
                        </div>
                    </div>

                    <!-- Profile Dropdown Menu -->
                    <div *ngIf="showProfileMenu" class="absolute right-0 top-full mt-2 bg-white rounded-lg shadow-xl border border-gray-200 min-w-64 z-50">
                        <!-- Employee Info Header -->
                        <div class="p-4 border-b border-gray-200 bg-slate-50 rounded-t-lg">
                            <div class="flex items-center gap-3">
                                <div class="w-12 h-12 bg-slate-300 rounded-full flex items-center justify-center">
                                    <i *ngIf="!profileImageUrl" class="pi pi-user text-slate-600 text-lg"></i>
                                    <img *ngIf="profileImageUrl" [src]="profileImageUrl" alt="Profile" class="w-full h-full object-cover rounded-full" />
                                </div>
                                <div>
                                    <div class="font-semibold text-gray-900">{{ employeeInfo?.userName }}</div>
                                    <div class="text-sm text-gray-600">{{ employeeInfo?.email }}</div>
                                    <div class="text-xs text-yellow-600 flex items-center gap-1 mt-1 font-medium">
                                        <i class="pi pi-briefcase"></i>
                                        {{ employeeInfo?.position }} Access
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Menu Items -->
                        <div class="py-2">
                            <button class="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors" (click)="goToProfile()">
                                <i class="pi pi-user text-gray-600"></i>
                                <span class="text-gray-800">My Profile</span>
                            </button>

                            <button class="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors" (click)="goToDashboard()">
                                <i class="pi pi-home text-gray-600"></i>
                                <span class="text-gray-800">Dashboard</span>
                            </button>

                            <button class="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors" (click)="goToProducts()">
                                <i class="pi pi-database text-gray-600"></i>
                                <span class="text-gray-800">Manage Products</span>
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

                <!-- Quick Logout Button -->
                <div class="nav-item flex flex-col items-center justify-center cursor-pointer px-3 py-2 rounded transition-all duration-300 h-12 min-w-16" (click)="logout()">
                    <i class="pi pi-sign-out text-white text-base mb-1"></i>
                    <span class="text-xs text-white font-medium">Logout</span>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            .bg-employee-dark {
                background: linear-gradient(135deg, #1e293b 10%, #334155 100%);
                border-bottom: 2px solid #fbbf24;
            }

            .layout-topbar {
                display: flex;
                align-items: center;
                padding: 0.75rem 1rem;
                min-height: 64px;
                gap: 1rem;
                width: 100%;
            }

            .layout-topbar-logo-container {
                display: flex;
                align-items: center;
                min-width: 280px;
                flex-shrink: 0;
            }

            .layout-topbar-logo {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                text-decoration: none;
                font-size: 1.25rem;
            }

            /* ✅ Evenly distributed navigation */
            .flex-1 {
                flex: 1;
            }

            /* Navigation items - Employee theme */
            .nav-item {
                border: 1px solid transparent;
                color: white !important;
                transition: all 0.2s ease;
            }

            .nav-item:hover {
                background-color: rgba(251, 191, 36, 0.2);
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                border-color: rgba(251, 191, 36, 0.3);
                transform: translateY(-1px);
            }

            .nav-item i {
                color: white !important;
            }

            .nav-item span {
                color: white !important;
                display: block !important;
            }

            /* Profile dropdown styling */
            .profile-dropdown {
                position: relative;
            }

            /* ✅ Responsive adjustments */
            @media (max-width: 1400px) {
                .layout-topbar {
                    gap: 0.5rem;
                }

                .layout-topbar-logo-container {
                    min-width: 250px;
                }

                .nav-item span {
                    font-size: 0.7rem;
                }

                .nav-item {
                    padding: 0.4rem 0.8rem !important;
                    min-width: 16px !important;
                }
            }

            @media (max-width: 1200px) {
                .nav-item span {
                    display: none !important;
                }

                .nav-item {
                    padding: 0.5rem !important;
                    min-width: 12px !important;
                }
            }

            /* Enhanced button effects */
            .nav-item:active {
                transform: translateY(0);
                background-color: rgba(251, 191, 36, 0.3);
            }

            /* Menu items hover */
            .profile-dropdown button:hover {
                background-color: #f8fafc !important;
            }

            /* ✅ Ensure even spacing */
            .justify-evenly {
                justify-content: space-evenly;
            }
        `
    ]
})
export class AppTopbarEmployee implements OnInit {
    employeeInfo?: EmployeeInfo;
    showProfileMenu: boolean = false;
    profileImageUrl?: string = '';
    searchText: string = '';
    isEmployee: boolean = false;
    isManager: boolean = false;

    notificationsCount: number = 0;

    constructor(
        public layoutService: LayoutService,
        private router: Router,
        private authService: AuthServiceService,
        private employeeService: EmployeeService,
        private updateInfoService: UpdateInfoServiceService
    ) {}

    ngOnInit() {
        this.isManager = this.authService.isManager();
        this.isEmployee = this.authService.isEmployee();
        if (this.isEmployee) {
            this.loadEmployeeInfo();
             this.getNotifications();
            this.updateNotifications();
        }

        // Close profile menu when clicking outside
        document.addEventListener('click', (event) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.profile-dropdown')) {
                this.showProfileMenu = false;
            }
        });

    }

    updateNotifications(): void {
         this.updateInfoService.notificationsCount$.subscribe(() => {
            this.getNotifications();
        });
    }

    getNotifications() {
        this.employeeService.getUserNotifications().subscribe({
            next: (res) => {
                this.notificationsCount = res.length;
                console.log('✅ Unread notifications loaded:', this.notificationsCount);
            },
            error: (err) => {
                console.error('❌ Error loading notifications:', err);
            }
        });
    }

    loadEmployeeInfo() {
        this.employeeService.getEmployeeInfo().subscribe({
            next: (data) => {
                this.employeeInfo = data;
                if (data.profileImagePath) {
                    this.profileImageUrl = `https://localhost:7087${data.profileImagePath}`;
                }
                console.log('✅ Employee info loaded:', this.employeeInfo);
            },
            error: (error) => {
                console.error('❌ Error loading employee info:', error);
            }
        });
    }

    toggleProfileMenu() {
        this.showProfileMenu = !this.showProfileMenu;
    }

    clearSearch() {
        this.searchText = '';
    }

    onSearch() {
        if (this.searchText.trim()) {
            console.log('🔍 Employee searching for:', this.searchText);
            // Implement employee search functionality
        }
    }

    // Navigation Methods
    goToNewProduct() {
        this.router.navigate(['/add-new-product']);
    }

    goToNewCategory() {
        this.router.navigate(['/add-new-category']);
    }

    goToProductVariants() {
        this.router.navigate(['/add-product-variants']);
    }

    goToOrdersManagement() {
        this.router.navigate(['/orders']);
    }

    goToManageProducts() {
        this.router.navigate(['/manage-products']);
    }

    goToNewCustomer() {
        this.router.navigate(['/register']);
    }

    goToMeetings() {
        this.router.navigate(['/meetings']);
    }

    goToReports() {
        this.router.navigate(['/statistics']);
    }

    goToEmployees() {
        this.router.navigate(['/employees']);
    }

    goToProfile() {
        this.showProfileMenu = false;
        this.router.navigate(['/employee-profile']);
    }

    goToDashboard() {
        this.showProfileMenu = false;
        this.router.navigate(['/statistics']);
    }

    goToProducts() {
        this.showProfileMenu = false;
        this.router.navigate(['/manage-products']);
    }

    goToActivity() {
        this.showProfileMenu = false;
        if (this.isEmployee)
        {
            this.router.navigate(['/daily-activities']);
            return;
        }
        this.router.navigate(['/activities']);
    }

    logout() {
        this.showProfileMenu = false;
        this.authService.logout();
    }
}
