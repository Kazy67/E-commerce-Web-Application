import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ManagerServiceService } from '../../../myservices/manager/manager-service.service';
import { EmployeeInfoDto } from './employees.component';


export interface EmployeePromotionDto {
    employeeId: string;
    department: string;
    position: string;
}

@Component({
    selector: 'app-promote-employee',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        CardModule,
        SelectModule,
        ToastModule,
        ConfirmDialogModule,
        TagModule,
        DividerModule
    ],
    template: `
        <p-toast></p-toast>
        <p-confirmDialog></p-confirmDialog>

        <div class="min-h-screen bg-gray-50 p-6">
            <div class="max-w-6xl mx-auto">
                <!-- Header -->
                <div class="flex items-center mb-8">
                    <div class="flex items-center gap-4">
                        <img 
                            src="assets/images/left-arrow.png" 
                            (click)="goBack()" 
                            class="w-10 h-8 cursor-pointer hover:opacity-75 transition-opacity" 
                        />
                        <div>
                            <h1 class="text-3xl font-bold text-gray-900 mb-2">
                                <img src="assets/images/promotion.png" class="w-10 h-10 inline-block mr-3" />
                                Employee Promotion
                            </h1>
                            <p class="text-gray-600">Update employee position and department</p>
                        </div>
                    </div>
                </div>

                <!-- Loading State -->
                <div *ngIf="isLoading" class="flex justify-center items-center py-20">
                    <div class="text-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p class="text-gray-600">Loading employee details...</p>
                    </div>
                </div>

                <!-- Employee Not Found -->
                <div *ngIf="!isLoading && !employee" class="text-center py-20">
                    <i class="pi pi-exclamation-triangle text-6xl text-red-400 mb-4"></i>
                    <h2 class="text-2xl font-semibold text-gray-900 mb-2">Employee Not Found</h2>
                    <p class="text-gray-600 mb-4">The employee you're looking for doesn't exist or has been removed.</p>
                    <p-button label="Go Back" icon="pi pi-arrow-left" (onClick)="goBack()" severity="secondary"></p-button>
                </div>

                <!-- Main Content -->
                <div *ngIf="!isLoading && employee" class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <!-- Left Side - Employee Information -->
                    <div class="space-y-6">
                        <p-card header="Current Employee Information" styleClass="h-fit">
                            <!-- Employee Photo and Basic Info -->
                            <div class="flex items-start gap-6 mb-6">
                                <div class="relative">
                                    <img 
                                        [src]="getProfileImageUrl(employee.profileImagePath)" 
                                        [alt]="employee.userName"
                                        class="w-24 h-24 object-cover rounded-full border-4 border-blue-200 shadow-lg"
                                        (error)="onImageError($event)"
                                    />
                                    <div class="absolute -bottom-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-bold shadow-md">
                                        {{ employee.isActive ? 'ACTIVE' : 'INACTIVE' }}
                                    </div>
                                </div>
                                <div class="flex-1">
                                    <h3 class="text-2xl font-bold text-gray-900 mb-2">{{ employee.userName }}</h3>
                                    <div class="space-y-2">
                                        <div class="flex items-center gap-2">
                                            <i class="pi pi-id-card text-blue-500"></i>
                                            <span class="text-sm text-gray-600">Employee ID:</span>
                                            <span class="font-mono bg-gray-100 px-2 py-1 rounded text-sm">{{ employee.employeeId }}</span>
                                        </div>
                                        <div class="flex items-center gap-2">
                                            <i class="pi pi-envelope text-blue-500"></i>
                                            <a [href]="'mailto:' + employee.email" class="text-blue-600 hover:underline">{{ employee.email }}</a>
                                        </div>
                                        <div *ngIf="employee.phoneNumber" class="flex items-center gap-2">
                                            <i class="pi pi-phone text-blue-500"></i>
                                            <a [href]="'tel:' + employee.phoneNumber" class="text-blue-600 hover:underline">{{ employee.phoneNumber }}</a>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <p-divider></p-divider>

                            <!-- Current Position Details -->
                            <div class="space-y-4">
                                <h4 class="text-lg font-semibold text-gray-800 mb-4">
                                    <i class="pi pi-briefcase mr-2 text-purple-500"></i>
                                    Current Role Information
                                </h4>
                                
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div class="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                        <div class="flex items-center gap-2 mb-2">
                                            <i class="pi pi-building text-blue-600"></i>
                                            <span class="text-sm font-medium text-blue-800">Department</span>
                                        </div>
                                        <p-tag [value]="employee.department" severity="info" [rounded]="true" styleClass="text-base px-3 py-2"></p-tag>
                                    </div>

                                    <div class="bg-green-50 p-4 rounded-lg border border-green-200">
                                        <div class="flex items-center gap-2 mb-2">
                                            <i class="pi pi-user text-green-600"></i>
                                            <span class="text-sm font-medium text-green-800">Position</span>
                                        </div>
                                        <p-tag [value]="employee.position" severity="success" [rounded]="true" styleClass="text-base px-3 py-2"></p-tag>
                                    </div>
                                </div>

                                <div class="bg-stone-100 p-4 rounded-lg border border-gray-200">
                                    <div class="flex items-center gap-2 mb-2">
                                        <i class="pi pi-calendar text-gray-600"></i>
                                        <span class="text-sm font-medium text-zinc-800">Employment Details</span>
                                    </div>
                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span class="text-gray-600">Hire Date:</span>
                                            <span class="font-medium ml-2">{{ formatDate(employee.hireDate) }}</span>
                                        </div>
                                        <div>
                                            <span class="text-gray-600">Work Duration:</span>
                                            <span class="font-medium ml-2">{{ getWorkDuration(employee.hireDate) }}</span>
                                        </div>
                                    </div>
                                </div>

                                <div *ngIf="employee.address" class="bg-amber-50 p-4 rounded-lg border border-amber-200">
                                    <div class="flex items-start gap-2">
                                        <i class="pi pi-map-marker text-amber-600 mt-1"></i>
                                        <div>
                                            <span class="text-sm font-medium text-amber-800 block mb-1">Address</span>
                                            <span class="text-sm text-amber-700">{{ employee.address }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </p-card>
                    </div>

                    <!-- Right Side - Promotion Form -->
                    <div class="space-y-3">
                        <p-card header="Promote Employee" styleClass="h-fit">
                            <div class="space-y-4">
                                <!-- Promotion Form Header -->
                                <div class="text-center bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
                                    <div class="flex justify-center">
                                        <img src="assets/images/trophy.png" class="w-10 h-10">
                                    </div>
                                    <h3 class="text-lg font-semibold text-gray-800 mt-1 mb-1">Employee Promotion</h3>
                                    <p class="text-sm text-gray-600">Select new department and position for {{ employee.userName }}</p>
                                </div>

                                <!-- New Department Selection -->
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-2">
                                        <i class="pi pi-building mr-2 text-blue-500"></i>
                                        New Department <span class="text-red-500">*</span>
                                    </label>
                                    <p-select
                                        [(ngModel)]="selectedDepartment"
                                        [options]="departments"
                                        optionLabel="name"
                                        optionValue="name"
                                        placeholder="Select new department"
                                        [fluid]="true"
                                        styleClass="w-full"
                                        (onChange)="onDepartmentChange()"
                                    >
                                        <ng-template let-department pTemplate="item">
                                            <div class="flex items-center gap-2 p-2">
                                                <img src="assets/images/{{department.icon}}" class="w-4 h-4">
                                                <span>{{ department.name }}</span>
                                                <span *ngIf="department.name === employee.department" 
                                                      class="ml-auto text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                                    Current
                                                </span>
                                            </div>
                                        </ng-template>
                                    </p-select>
                                    <small class="text-gray-500 mt-1 block">
                                        Current: <span class="font-medium">{{ employee.department }}</span>
                                    </small>
                                </div>

                                <!-- New Position Selection -->
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-2">
                                        <i class="pi pi-user mr-2 text-green-500"></i>
                                        New Position <span class="text-red-500">*</span>
                                    </label>
                                    <p-select
                                        [(ngModel)]="selectedPosition"
                                        [options]="positions"
                                        optionLabel="name"
                                        optionValue="name"
                                        placeholder="Select new position"
                                        [fluid]="true"
                                        styleClass="w-full"
                                        (onChange)="onPositionChange()"
                                    >
                                        <ng-template let-position pTemplate="item">
                                            <div class="flex items-center gap-2 p-2">
                                                <img src="assets/images/{{position.icon}}" class="w-4 h-4">
                                                <span>{{ position.name }}</span>
                                                <span *ngIf="position.name === employee.position" 
                                                      class="ml-auto text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                                    Current
                                                </span>
                                            </div>
                                        </ng-template>
                                    </p-select>
                                    <small class="text-gray-500 mt-1 block">
                                        Current: <span class="font-medium">{{ employee.position }}</span>
                                    </small>
                                </div>

                                <!-- Changes Summary -->
                                <div *ngIf="hasChanges()" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                    <h4 class="flex items-center gap-2 text-sm font-medium text-yellow-800 mb-3">
                                        <i class="pi pi-info-circle"></i>
                                        Promotion Summary
                                    </h4>
                                    <div class="space-y-2 text-sm">
                                        <div *ngIf="isDepartmentChanging()" class="flex justify-between">
                                            <span class="text-yellow-700">Department:</span>
                                            <span class="font-medium">
                                                {{ employee.department }} → {{ selectedDepartment }}
                                            </span>
                                        </div>
                                        <div *ngIf="isPositionChanging()" class="flex justify-between">
                                            <span class="text-yellow-700">Position:</span>
                                            <span class="font-medium">
                                                {{ employee.position }} → {{ selectedPosition }}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Warning if no changes -->
                                <div *ngIf="!hasChanges() && (selectedDepartment || selectedPosition)" 
                                     class="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                    <div class="flex items-center gap-2 text-sm text-orange-800">
                                        <i class="pi pi-exclamation-triangle"></i>
                                        <span>No changes detected. Please select different department or position to promote the employee.</span>
                                    </div>
                                </div>

                                <p-divider></p-divider>

                                <!-- Action Buttons -->
                                <div class="flex gap-3">
                                    <p-button 
                                        label="Promote Employee" 
                                        icon="pi pi-check" 
                                        (onClick)="promoteEmployee()" 
                                        severity="success"
                                        [disabled]="!canPromote() || isPromoting"
                                        [loading]="isPromoting"
                                        styleClass="flex-1">
                                    </p-button>
                                    
                                    <p-button 
                                        label="Cancel" 
                                        icon="pi pi-times" 
                                        (onClick)="goBack()" 
                                        severity="secondary" 
                                        [outlined]="true"
                                        [disabled]="isPromoting">
                                    </p-button>
                                </div>

                                <!-- Reset Button -->
                                <div class="text-center">
                                    <p-button 
                                        label="Reset Selections" 
                                        icon="pi pi-refresh" 
                                        (onClick)="resetSelections()" 
                                        severity="secondary" 
                                        [outlined]="true"
                                        size="small"
                                        [disabled]="isPromoting || (!selectedDepartment && !selectedPosition)">
                                    </p-button>
                                </div>
                            </div>
                        </p-card>
                    </div>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-card .p-card-header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border-bottom: none;
                font-weight: 600;
                border-radius: 6px 6px 0 0;
            }

            :host ::ng-deep .p-card .p-card-body {
                padding: 1.5rem;
            }

            :host ::ng-deep .p-select {
                border: 2px solid #e5e7eb;
                border-radius: 8px;
                transition: all 0.3s ease;
            }

            :host ::ng-deep .p-select:not(.p-disabled).p-focus {
                border-color: #3b82f6;
                box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
            }

            .animate-spin {
                animation: spin 1s linear infinite;
            }

            @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }

            .transition-opacity {
                transition: opacity 0.3s ease;
            }
        `
    ],
    providers: [MessageService, ConfirmationService]
})
export class PromoteEmployeeComponent implements OnInit {
    employee: EmployeeInfoDto | null = null;
    employeeId: string = '';
    isLoading: boolean = false;
    isPromoting: boolean = false;

    // Form selections
    selectedDepartment: string = '';
    selectedPosition: string = '';

    // Options
    departments = [
        { name: 'Electronics', icon: 'elec.png' },
        { name: 'Books', icon: 'books.png' },
        { name: 'Clothing & Fashion', icon: 'clothes.png' },
        { name: 'Home & Garden', icon: 'garden.png' },
        { name: 'Sports & Outdoors', icon: 'ball.png' },
        { name: 'Toys & Games', icon: 'toy.png' },
        { name: 'Furniture', icon: 'furn.png' },
        { name: 'Accessories', icon: 'compass.png' }
    ];

    positions = [
        { name: 'Warehouse Associate', icon: 'warehouse-worker.png' },
        { name: 'Picker/Packer', icon: 'packing.png' },
        { name: 'Inventory Specialist', icon: 'inventory-spec.png' },
        { name: 'Quality Control Inspector', icon: 'security-spec.png' },
        { name: 'Delivery Driver', icon: 'van.png' },
        { name: 'Sortation Associate', icon: 'sortation-spec.png' }
    ];

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private managerService: ManagerServiceService
    ) {}

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.employeeId = params['employeeId'];
            console.log('Employee ID from query params:', this.employeeId);
            if (this.employeeId) {
                this.loadEmployeeDetails();
            } else {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Employee ID is required'
                });
                this.goBack();
            }
        });
    }

    loadEmployeeDetails() {
        this.isLoading = true;
        
        // TODO: Replace with actual service call
        this.managerService.getEmployeeById(this.employeeId).subscribe({
            next: (employee) => {
                this.employee = employee;
                this.initializeSelections();
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading employee:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load employee details'
                });
                this.isLoading = false;
            }
        });
    }

    initializeSelections() {
        if (this.employee) {
            // Initialize with current values
            this.selectedDepartment = this.employee.department;
            this.selectedPosition = this.employee.position;
        }
    }

    onDepartmentChange() {
        // Can add logic here if needed when department changes
    }

    onPositionChange() {
        // Can add logic here if needed when position changes
    }

    hasChanges(): boolean {
        if (!this.employee) return false;
        return this.isDepartmentChanging() || this.isPositionChanging();
    }

    isDepartmentChanging(): boolean {
        if (!this.employee) return false;
        return this.selectedDepartment && this.selectedDepartment !== this.employee.department;
    }

    isPositionChanging(): boolean {
        if (!this.employee) return false;
        return this.selectedPosition && this.selectedPosition !== this.employee.position;
    }

    canPromote(): boolean {
        return this.selectedDepartment && this.selectedPosition && this.hasChanges();
    }

    resetSelections() {
        if (this.employee) {
            this.selectedDepartment = this.employee.department;
            this.selectedPosition = this.employee.position;
        }
    }

    promoteEmployee() {
        if (!this.canPromote() || !this.employee) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Invalid Selection',
                detail: 'Please select different department or position to promote the employee'
            });
            return;
        }

        const promotionData: EmployeePromotionDto = {
            employeeId: this.employee.employeeId,
            department: this.selectedDepartment,
            position: this.selectedPosition
        };

        const changes = [];
        if (this.isDepartmentChanging()) {
            changes.push(`Department: ${this.employee.department} → ${this.selectedDepartment}`);
        }
        if (this.isPositionChanging()) {
            changes.push(`Position: ${this.employee.position} → ${this.selectedPosition}`);
        }

        this.confirmationService.confirm({
            message: `Are you sure you want to promote ${this.employee.userName}?\n\nChanges:\n${changes.join('\n')}`,
            header: 'Confirm Employee Promotion',
            icon: 'pi pi-question-circle',
            acceptButtonStyleClass: 'p-button-success',
            accept: () => {
                this.isPromoting = true;
                
                // TODO: Replace with actual service call
                this.managerService.promoteEmployee(promotionData).subscribe({
                    next: (response) => {
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Promotion Successful',
                            detail: `${this.employee!.userName} has been successfully promoted!`
                        });
                        this.isPromoting = false;
                        
                        // Optionally navigate back after a delay
                        setTimeout(() => {
                            this.goBack();
                        }, 2000);
                    },
                    error: (err) => {
                        console.error('Error promoting employee:', err);
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Promotion Failed',
                            detail: 'Failed to promote employee. Please try again.'
                        });
                        this.isPromoting = false;
                    }
                });
            }
        });
    }

    goBack() {
        this.router.navigate(['/employees']);
    }

    // Utility methods
    getProfileImageUrl(imagePath?: string): string {
        if (!imagePath) return 'assets/images/employee.png';
        if (imagePath.startsWith('http')) return imagePath;
        return `https://localhost:7087${imagePath}`;
    }

    onImageError(event: any) {
        event.target.src = 'assets/images/employee.png';
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    getWorkDuration(hireDateString: string): string {
        const hireDate = new Date(hireDateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - hireDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays < 30) {
            return `${diffDays} days`;
        } else if (diffDays < 365) {
            const months = Math.floor(diffDays / 30);
            return `${months} month${months > 1 ? 's' : ''}`;
        } else {
            const years = Math.floor(diffDays / 365);
            const months = Math.floor((diffDays % 365) / 30);
            return `${years} year${years > 1 ? 's' : ''} ${months} month${months !== 1 ? 's' : ''}`;
        }
    }
}
