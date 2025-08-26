import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule } from 'primeng/card';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ManagerServiceService } from '../../../myservices/manager/manager-service.service';
import { Router } from '@angular/router';
import { query } from '@angular/animations';

export interface EmployeeInfoDto {
    userId: string;
    employeeId: string;
    userName: string;
    email: string;
    profileImagePath?: string;
    phoneNumber?: string;
    address?: string;
    position: string;
    department: string;
    hireDate: string;
    isActive?: boolean;
}

@Component({
    selector: 'app-employees',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        TableModule,
        TagModule,
        InputTextModule,
        DropdownModule,
        ToastModule,
        ConfirmDialogModule,
        CardModule,
        ToolbarModule
    ],
    template: `
        <p-toast></p-toast>
        <p-confirmDialog></p-confirmDialog>

        <div class="min-h-screen bg-gray-50 p-6">
            <div class="max-w-full mx-auto">
                <!-- Header -->
                <div class="flex justify-between items-center mb-8">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-900 mb-2">
                            <img src="assets/images/team.png" class="w-10 h-10 inline-block mr-3" />
                            Employee Management
                        </h1>
                        <p class="text-gray-600">Manage and oversee all company employees</p>
                    </div>
                    <div class="flex gap-3">
                        <p-button 
                            label="Add New Employee" 
                            icon="pi pi-user-plus" 
                            (onClick)="addNewEmployee()" 
                            severity="success"
                            [style]="{ 'background-color': '#4ed94c', 'color': '#ffffff', 'border-color': '#bd96f2' }">
                        </p-button>
                        <p-button 
                            label="Refresh" 
                            icon="pi pi-refresh" 
                            (onClick)="loadEmployees()" 
                            [outlined]="true"
                            [style]="{ 'background-color': '#e0f2fe', 'color': '#f59e0b', 'border-color': '#0284c7' }">
                        </p-button>
                    </div>
                </div>

                <!-- Filters and Search -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <!-- Search Input -->
                        <div class="relative">
                            <input
                                type="text"
                                pInputText
                                [(ngModel)]="searchText"
                                placeholder="Search employees..."
                                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                (input)="onSearch()"
                            />
                            <i class="pi pi-search absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                        </div>

                        <!-- Department Filter -->
                        <p-dropdown
                            [(ngModel)]="selectedDepartment"
                            [options]="departmentOptions"
                            placeholder="All Departments"
                            optionLabel="label"
                            optionValue="value"
                            [showClear]="true"
                            (onChange)="onFilter()"
                            styleClass="w-full">
                        </p-dropdown>

                        <!-- Position Filter -->
                        <p-dropdown
                            [(ngModel)]="selectedPosition"
                            [options]="positionOptions"
                            placeholder="All Positions"
                            optionLabel="label"
                            optionValue="value"
                            [showClear]="true"
                            (onChange)="onFilter()"
                            styleClass="w-full">
                        </p-dropdown>

                        <!-- Status Filter -->
                        <p-dropdown
                            [(ngModel)]="selectedStatus"
                            [options]="statusOptions"
                            placeholder="All Status"
                            optionLabel="label"
                            optionValue="value"
                            [showClear]="true"
                            (onChange)="onFilter()"
                            styleClass="w-full">
                        </p-dropdown>
                    </div>

                    <!-- Stats Row -->
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-200">
                        <div class="text-center">
                            <div class="text-2xl font-bold text-blue-600">{{ totalEmployees }}</div>
                            <div class="text-sm text-gray-600">Total Employees</div>
                        </div>
                        <div class="text-center">
                            <div class="text-2xl font-bold text-green-600">{{ activeEmployees }}</div>
                            <div class="text-sm text-gray-600">Active</div>
                        </div>
                        <div class="text-center">
                            <div class="text-2xl font-bold text-red-600">{{ inactiveEmployees }}</div>
                            <div class="text-sm text-gray-600">Inactive</div>
                        </div>
                        <div class="text-center">
                            <div class="text-2xl font-bold text-purple-600">{{ departmentCount }}</div>
                            <div class="text-sm text-gray-600">Departments</div>
                        </div>
                    </div>
                </div>

                <!-- Loading State -->
                <div *ngIf="isLoading" class="flex justify-center items-center py-20">
                    <div class="text-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p class="text-gray-600">Loading employees...</p>
                    </div>
                </div>

                <!-- Employees Table -->
                <div *ngIf="!isLoading" class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <p-table
                        [value]="filteredEmployees"
                        [paginator]="true"
                        [rows]="10"
                        [rowsPerPageOptions]="[10, 25, 50]"
                        [showCurrentPageReport]="true"
                        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} employees"
                        [tableStyle]="{ 'min-width': '70rem' }"
                        styleClass="p-datatable-striped"
                        [sortField]="'userName'"
                        [sortOrder]="1"
                        [globalFilterFields]="['userName', 'email', 'employeeId', 'position', 'department']"
                    >
                        <ng-template pTemplate="header">
                            <tr>
                                <th style="width: 3rem">&#8470;</th>
                                <th style="width: 4rem">Photo</th>
                                <th pSortableColumn="employeeId">
                                    Employee ID <p-sortIcon field="employeeId"></p-sortIcon>
                                </th>
                                <th pSortableColumn="userName">
                                    Name <p-sortIcon field="userName"></p-sortIcon>
                                </th>
                                <th pSortableColumn="email">
                                    Email <p-sortIcon field="email"></p-sortIcon>
                                </th>
                                <th pSortableColumn="position">
                                    Position <p-sortIcon field="position"></p-sortIcon>
                                </th>
                                <th pSortableColumn="department">
                                    Department <p-sortIcon field="department"></p-sortIcon>
                                </th>
                                <th>Contact</th>
                                <th pSortableColumn="hireDate">
                                    Hire Date <p-sortIcon field="hireDate"></p-sortIcon>
                                </th>
                                <th pSortableColumn="isActive">
                                    Status <p-sortIcon field="isActive"></p-sortIcon>
                                </th>
                                <th style="width: 8rem">Actions</th>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="body" let-employee let-rowIndex="rowIndex">
                            <tr [class.opacity-60]="!employee.isActive">
                                <!-- Row Number -->
                                <td>{{ rowIndex + 1 }}</td>

                                <!-- Profile Image -->
                                <td>
                                    <div class="relative">
                                        <img 
                                            [src]="getProfileImageUrl(employee.profileImagePath)" 
                                            [alt]="employee.userName"
                                            class="w-10 h-10 object-cover rounded-full border-2 border-gray-200 shadow-sm"
                                            (error)="onImageError($event)"
                                        />
                                        <div 
                                            *ngIf="!employee.isActive" 
                                            class="absolute inset-0 bg-gray-500 bg-opacity-50 rounded-full flex items-center justify-center">
                                            <i class="pi pi-ban text-white text-xs"></i>
                                        </div>
                                    </div>
                                </td>

                                <!-- Employee ID -->
                                <td>
                                    <span 
                                        class="font-mono text-sm bg-gray-100 px-2 py-1 rounded cursor-pointer hover:bg-gray-200 transition-colors"
                                        (click)="copyToClipboard(employee.employeeId)"
                                        [title]="'Click to copy: ' + employee.employeeId">
                                        {{ employee.employeeId }}
                                    </span>
                                </td>

                                <!-- Name -->
                                <td>
                                    <div class="flex flex-col">
                                        <div class="font-medium text-gray-900">{{ employee.userName }}</div>
                                    </div>
                                </td>

                                <!-- Email -->
                                <td>
                                    <a 
                                        [href]="'mailto:' + employee.email" 
                                        class="text-blue-600 hover:text-blue-800 hover:underline"
                                        [title]="'Send email to ' + employee.email">
                                        {{ employee.email }}
                                    </a>
                                </td>

                                <!-- Position -->
                                <td>
                                    <p-tag 
                                        [value]="employee.position" 
                                        severity="info"
                                        [rounded]="true">
                                    </p-tag>
                                </td>

                                <!-- Department -->
                                <td>
                                    <span class="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                                        {{ employee.department }}
                                    </span>
                                </td>

                                <!-- Contact -->
                                <td>
                                    <div class="text-sm">
                                        <div *ngIf="employee.phoneNumber" class="flex items-center gap-1 mb-1">
                                            <i class="pi pi-phone text-emerald-300 text-xs"></i>
                                            <a 
                                                [href]="'tel:' + employee.phoneNumber" 
                                                class="text-gray-600 hover:text-blue-600">
                                                {{ employee.phoneNumber }}
                                            </a>
                                        </div>
                                        <div *ngIf="employee.address" class="flex items-start gap-1">
                                            <i class="pi pi-map-marker text-amber-300 text-xs mt-0.5"></i>
                                            <span class="text-gray-600 text-xs line-clamp-2" [title]="employee.address">
                                                {{ employee.address }}
                                            </span>
                                        </div>
                                        <div *ngIf="!employee.phoneNumber && !employee.address" class="text-gray-400 text-xs">
                                            No contact info
                                        </div>
                                    </div>
                                </td>

                                <!-- Hire Date -->
                                <td>
                                    <div class="text-sm">
                                        <div class="font-medium text-gray-900">{{ formatDate(employee.hireDate) }}</div>
                                        <div class="text-xs text-gray-500">{{ getWorkDuration(employee.hireDate) }}</div>
                                    </div>
                                </td>

                                <!-- Status -->
                                <td>
                                    <p-tag 
                                        [value]="employee.isActive ? 'Active' : 'Inactive'" 
                                        [severity]="employee.isActive ? 'success' : 'danger'"
                                        [rounded]="true">
                                    </p-tag>
                                </td>

                                <!-- Actions -->
                                <td>
                                    <div class="flex gap-1">
                                    
                                        <!-- Edit -->
                                        <p-button 
                                            icon="pi pi-user-edit" 
                                            (onClick)="editEmployee(employee)"
                                            size="small" 
                                            severity="info" 
                                            [disabled]="!employee.isActive"
                                            [outlined]="true"
                                            pTooltip="Edit Employee">
                                        </p-button>
                                        <!-- Remove -->
                                        <p-button 
                                            icon="pi pi-user-minus" 
                                            (onClick)="removeEmployee(employee)"
                                            size="small" 
                                            severity="danger" 
                                            [disabled]="!employee.isActive"
                                            [outlined]="true"
                                            pTooltip="Remove Employee">
                                        </p-button>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="emptymessage">
                            <tr>
                                <td colspan="11" class="text-center py-12">
                                    <div class="flex flex-col items-center">
                                        <i class="pi pi-users text-6xl text-gray-300 mb-4"></i>
                                        <h3 class="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
                                        <p class="text-gray-500 mb-4">
                                            {{ searchText ? 'No employees match your search criteria.' : 'Get started by adding your first employee.' }}
                                        </p>
                                        <p-button 
                                            *ngIf="!searchText"
                                            label="Add First Employee" 
                                            icon="pi pi-plus" 
                                            (onClick)="addNewEmployee()"
                                            severity="success">
                                        </p-button>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-datatable {
                border: none;
            }

            :host ::ng-deep .p-datatable .p-datatable-header {
                background: #f8fafc;
                border-bottom: 1px solid #e2e8f0;
                padding: 1rem;
                font-weight: 600;
            }

            :host ::ng-deep .p-datatable .p-datatable-thead > tr > th {
                background: #f9fafb;
                border: none;
                border-bottom: 2px solid #e5e7eb;
                color: #374151;
                font-weight: 600;
                font-size: 0.875rem;
                padding: 1rem 0.75rem;
                white-space: nowrap;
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

            :host ::ng-deep .p-datatable .p-datatable-tbody > tr:nth-child(even) {
                background: #fafafa;
            }

            :host ::ng-deep .p-datatable .p-datatable-tbody > tr:nth-child(even):hover {
                background: #f0f0f0;
            }

            :host ::ng-deep .p-paginator {
                border: none;
                border-top: 1px solid #e5e7eb;
                background: #f9fafb;
                padding: 1rem;
            }

            .line-clamp-2 {
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .animate-spin {
                animation: spin 1s linear infinite;
            }

            @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
        `
    ],
    providers: [MessageService, ConfirmationService]
})
export class EmployeesComponent implements OnInit {
    employees: EmployeeInfoDto[] = [];
    filteredEmployees: EmployeeInfoDto[] = [];
    
    // Filter properties
    searchText: string = '';
    selectedDepartment: string = '';
    selectedPosition: string = '';
    selectedStatus: boolean | null = null;
    
    // Loading state
    isLoading: boolean = false;
    
    // Filter options
    departmentOptions: any[] = [];
    positionOptions: any[] = [];
    statusOptions = [
        { label: 'Active', value: true },
        { label: 'Inactive', value: false }
    ];

    // Stats
    get totalEmployees(): number { return this.employees.length; }
    get activeEmployees(): number { return this.employees.filter(e => e.isActive).length; }
    get inactiveEmployees(): number { return this.employees.filter(e => !e.isActive).length; }
    get departmentCount(): number { return new Set(this.employees.map(e => e.department)).size; }

    constructor(
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private managerService: ManagerServiceService,
        private router: Router
    ) {}

    ngOnInit() {
        this.loadEmployees();
    }

    loadEmployees() {
        this.isLoading = true;
        
        this.managerService.getAllEmployees().subscribe({
          next: (res) => {
            this.employees = res;
            this.setupFilterOptions();
            this.applyFilters();
            this.isLoading = false;
          },
          error: (err) => {
            console.error('Error loading employees:', err);
            this.isLoading = false;
          }
        });
    }

    setupFilterOptions() {
        // Setup department options
        const departments = [...new Set(this.employees.map(e => e.department))];
        this.departmentOptions = departments.map(dept => ({ label: dept, value: dept }));

        // Setup position options
        const positions = [...new Set(this.employees.map(e => e.position))];
        this.positionOptions = positions.map(pos => ({ label: pos, value: pos }));
    }

    onSearch() {
        this.applyFilters();
    }

    onFilter() {
        this.applyFilters();
    }

    applyFilters() {
        let filtered = [...this.employees];

        // Search filter
        if (this.searchText.trim()) {
            const search = this.searchText.toLowerCase();
            filtered = filtered.filter(employee =>
                employee.userName.toLowerCase().includes(search) ||
                employee.email.toLowerCase().includes(search) ||
                employee.employeeId.toLowerCase().includes(search) ||
                employee.position.toLowerCase().includes(search) ||
                employee.department.toLowerCase().includes(search)
            );
        }

        // Department filter
        if (this.selectedDepartment) {
            filtered = filtered.filter(employee => employee.department === this.selectedDepartment);
        }

        // Position filter
        if (this.selectedPosition) {
            filtered = filtered.filter(employee => employee.position === this.selectedPosition);
        }

        // Status filter
        if (this.selectedStatus !== null) {
            filtered = filtered.filter(employee => employee.isActive === this.selectedStatus);
        }

        this.filteredEmployees = filtered;
    }

    // Action methods
    addNewEmployee() {
        this.router.navigateByUrl('/register-employee');
    }

    viewEmployee(employee: EmployeeInfoDto) {
        this.messageService.add({
            severity: 'info',
            summary: 'View Employee',
            detail: `Viewing details for ${employee.userName}`
        });
    }

    editEmployee(employee: EmployeeInfoDto) {
        this.router.navigate(['promote-employee'], {queryParams: { employeeId: employee.employeeId }});
    }

    toggleEmployeeStatus(employee: EmployeeInfoDto) {
        const action = employee.isActive ? 'deactivate' : 'activate';
        this.confirmationService.confirm({
            message: `Are you sure you want to ${action} ${employee.userName}?`,
            header: `${action.charAt(0).toUpperCase() + action.slice(1)} Employee`,
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: employee.isActive ? 'p-button-warning' : 'p-button-success',
            accept: () => {
                // TODO: Implement actual status toggle
                employee.isActive = !employee.isActive;
                this.messageService.add({
                    severity: 'success',
                    summary: 'Status Updated',
                    detail: `${employee.userName} has been ${employee.isActive ? 'activated' : 'deactivated'}`
                });
                this.applyFilters();
            }
        });
    }

    removeEmployee(employee: EmployeeInfoDto) {
        this.confirmationService.confirm({
            message: `Are you sure you want to remove ${employee.userName} from the company?`,
            header: 'Remove Employee',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.managerService.inActivateEmployee(employee.employeeId).subscribe({
                  next: () => {
                      this.messageService.add({
                          severity: 'success',
                          summary: 'Employee Removed',
                          detail: `${employee.userName} has been removed from the company`
                      });
                      this.applyFilters();
                  },
                  error: () => {
                      this.messageService.add({
                          severity: 'error',
                          summary: 'Error',
                          detail: `Failed to remove ${employee.userName}. Please try again later.`
                      });
                  }
                });
            }
        });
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

    copyToClipboard(text: string) {
        navigator.clipboard.writeText(text).then(() => {
            this.messageService.add({
                severity: 'success',
                summary: 'Copied',
                detail: 'Employee ID copied to clipboard'
            });
        });
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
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
            return `${years}y ${months}m`;
        }
    }

   
}
