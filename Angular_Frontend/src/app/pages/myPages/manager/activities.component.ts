import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// PrimeNG imports
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker'; // ✅ Replace CalendarModule
import { IftaLabelModule } from 'primeng/iftalabel'; // ✅ Add IftaLabelModule
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule } from 'primeng/card';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ManagerServiceService } from '../../../myservices/manager/manager-service.service';

// Services

export interface ActivityViewDto {
  activityId: string;
  employeeId: string;
  workDate: string;
  filledDate: string;
  hoursWorked: number;
  summary: string;
  isReviewed: boolean;
  userName: string;
  position: string;
  department: string;
}

@Component({
  selector: 'app-activities',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    DatePickerModule, // ✅ Use DatePickerModule instead of CalendarModule
    IftaLabelModule,  // ✅ Add IftaLabelModule
    TableModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    CardModule,
    DropdownModule,
    InputTextModule,
    ProgressSpinnerModule
  ],
  template: `
    <p-toast></p-toast>
    <p-confirmDialog></p-confirmDialog>

    <div class="min-h-screen bg-gray-50 p-6">
      <div class="max-w-7xl mx-auto">
        
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <img src="assets/images/activity.png" class="w-11 h-11" />
              </div>
              <div>
                <h1 class="text-3xl font-bold text-gray-900">Employee Activities Review</h1>
                <p class="text-gray-600">View and review employee daily activities</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Date Selection Section -->
        <div class="bg-white rounded-lg p-6 mb-6 border border-gray-200 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-semibold text-gray-900">Select Date to View Activities</h2>
            
            <div class="flex gap-3 items-center">
              <!-- ✅ Replace the calendar with datepicker -->
              <div class="flex items-center gap-2">
                <p-iftalabel>
                  <p-datepicker 
                    [(ngModel)]="selectedDate" 
                    inputId="selectedDate"
                    showIcon 
                    iconDisplay="input"
                    (onSelect)="onDateSelect($event)"
                    dateFormat="dd/mm/yy"
                    [style]="{ width: '200px' }" />
                  <label for="selectedDate">Select Date</label>
                </p-iftalabel>
              </div>
              
              <p-button 
                label="Today" 
                (onClick)="selectToday()" 
                severity="info" 
                [outlined]="true" 
                size="small">
              </p-button>
              
              <p-button 
                label="Refresh" 
                icon="pi pi-refresh" 
                (onClick)="loadActivities()" 
                [loading]="isLoading"
                severity="secondary" 
                [outlined]="true" 
                size="small">
              </p-button>
            </div>
          </div>

          <!-- Stats Cards -->
          <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div class="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i class="pi pi-users text-blue-600"></i>
                </div>
                <div>
                  <div class="text-2xl font-bold text-blue-600">{{ activities.length }}</div>
                  <div class="text-sm text-gray-600">Total Activities</div>
                </div>
              </div>
            </div>
            
            <div class="bg-green-50 rounded-lg p-4 border border-green-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <i class="pi pi-check-circle text-green-600"></i>
                </div>
                <div>
                  <div class="text-2xl font-bold text-green-600">{{ getReviewedCount() }}</div>
                  <div class="text-sm text-gray-600">Reviewed</div>
                </div>
              </div>
            </div>
            
            <div class="bg-orange-50 rounded-lg p-4 border border-orange-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <i class="pi pi-clock text-orange-600"></i>
                </div>
                <div>
                  <div class="text-2xl font-bold text-orange-600">{{ getPendingCount() }}</div>
                  <div class="text-sm text-gray-600">Pending Review</div>
                </div>
              </div>
            </div>
            
            <div class="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <i class="pi pi-chart-line text-purple-600"></i>
                </div>
                <div>
                  <div class="text-2xl font-bold text-purple-600">{{ getTotalHours() }}</div>
                  <div class="text-sm text-gray-600">Total Hours</div>
                </div>
              </div>
            </div>
            
            <div class="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <i class="pi pi-building text-indigo-600"></i>
                </div>
                <div>
                  <div class="text-2xl font-bold text-indigo-600">{{ getUniqueDepartments() }}</div>
                  <div class="text-sm text-gray-600">Departments</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Activities Table -->
        <div class="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div class="p-6 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-semibold text-gray-900">
                Activities for {{ formatSelectedDate() }}
              </h3>
              
              <div class="flex gap-2" *ngIf="activities.length > 0">
                <p-button 
                  label="Mark All as Reviewed" 
                  icon="pi pi-check-circle" 
                  (onClick)="markAllAsReviewed()" 
                  severity="success"
                  [disabled]="getPendingCount() === 0"
                  size="small">
                </p-button>
              </div>
            </div>
          </div>

          <!-- Loading State -->
          <div *ngIf="isLoading" class="flex justify-center py-12">
            <p-progressSpinner 
              [style]="{ width: '50px', height: '50px' }" 
              styleClass="custom-spinner" 
              strokeWidth="8" 
              fill="#f3f4f6" 
              animationDuration=".5s">
            </p-progressSpinner>
          </div>

          <!-- No Data State -->
          <div *ngIf="!isLoading && activities.length === 0" class="text-center py-12">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="pi pi-calendar-times text-gray-400 text-2xl"></i>
            </div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">No Activities Found</h3>
            <p class="text-gray-600">No employee activities found for {{ formatSelectedDate() }}</p>
          </div>

          <!-- Activities Table -->
          <div *ngIf="!isLoading && activities.length > 0">
            <p-table 
              [value]="activities" 
              [paginator]="true" 
              [rows]="10" 
              [showCurrentPageReport]="true"
              currentPageReportTemplate="Showing {first} to {last} of {totalRecords} activities"
              [rowsPerPageOptions]="[10, 25, 50]"
              [responsive]="true"
              styleClass="p-datatable-gridlines">
              
              <ng-template pTemplate="header">
                <tr>
                  <th pSortableColumn="userName" style="min-width:150px">
                    Employee <p-sortIcon field="userName"></p-sortIcon>
                  </th>
                  <th pSortableColumn="department" style="min-width:120px">
                    Department <p-sortIcon field="department"></p-sortIcon>
                  </th>
                  <th pSortableColumn="position" style="min-width:120px">
                    Position <p-sortIcon field="position"></p-sortIcon>
                  </th>
                  <th pSortableColumn="hoursWorked" style="min-width:100px">
                    Hours <p-sortIcon field="hoursWorked"></p-sortIcon>
                  </th>
                  <th style="min-width:300px">Summary</th>
                  <th pSortableColumn="filledDate" style="min-width:120px">
                    Filled Date <p-sortIcon field="filledDate"></p-sortIcon>
                  </th>
                  <th pSortableColumn="isReviewed" style="min-width:100px">
                    Status <p-sortIcon field="isReViewed"></p-sortIcon>
                  </th>
                  <th style="min-width:100px">Actions</th>
                </tr>
              </ng-template>
              
              <ng-template pTemplate="body" let-activity>
                <tr>
                  <td>
                    <div class="flex items-center gap-3">
                      <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <i class="pi pi-user text-blue-600 text-sm"></i>
                      </div>
                      <div>
                        <div class="font-medium text-gray-900">{{ activity.userName }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p-tag 
                      [value]="activity.department" 
                      severity="info" 
                      [rounded]="true">
                    </p-tag>
                  </td>
                  <td>
                    <span class="text-gray-700 text-sm">{{ activity.position }}</span>
                  </td>
                  <td>
                    <div class="flex items-center gap-2">
                      <i class="pi pi-clock text-gray-400 text-sm"></i>
                      <span class="font-medium">{{ activity.hoursWorked }}h</span>
                    </div>
                  </td>
                  <td>
                    <div class="max-w-xs">
                      <p class="text-sm text-gray-700 line-clamp-2">{{ activity.summary }}</p>
                    </div>
                  </td>
                  <td>
                    <span class="text-sm text-gray-600">{{ formatDate(activity.filledDate) }}</span>
                  </td>
                  <td>
                    <p-tag 
                      [value]="activity.isReviewed ? 'Reviewed' : 'Pending'" 
                      [severity]="activity.isReviewed ? 'success' : 'warn'"
                      [rounded]="true">
                    </p-tag>
                  </td>
                  <td>
                    <div class="flex gap-1">
                      <p-button 
                        *ngIf="!activity.isReviewed"
                        icon="pi pi-check" 
                        (onClick)="markAsReviewed(activity)" 
                        severity="success"
                        [outlined]="true"
                        size="small"
                        pTooltip="Mark as Reviewed">
                      </p-button>
                      <p-button 
                        icon="pi pi-eye" 
                        (onClick)="viewDetails(activity)" 
                        severity="info"
                        [outlined]="true"
                        size="small"
                        pTooltip="View Details">
                      </p-button>
                    </div>
                  </td>
                </tr>
              </ng-template>
              
              <ng-template pTemplate="emptymessage">
                <tr>
                  <td colspan="8" class="text-center py-8">
                    <div class="text-gray-500">No activities found for the selected date</div>
                  </td>
                </tr>
              </ng-template>
            </p-table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* ✅ Update styles for datepicker */
    :host ::ng-deep .p-datepicker input {
      width: 200px;
    }

    :host ::ng-deep .p-datepicker .p-inputtext {
      width: 100%;
    }

    :host ::ng-deep .p-datatable .p-datatable-thead > tr > th {
      background-color: #f8fafc;
      color: #374151;
      font-weight: 600;
      border-bottom: 2px solid #e5e7eb;
    }

    :host ::ng-deep .p-datatable .p-datatable-tbody > tr:hover {
      background-color: #f9fafb;
    }

    :host ::ng-deep .p-datatable .p-datatable-tbody > tr > td {
      border-bottom: 1px solid #f3f4f6;
      padding: 1rem;
    }

    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    :host ::ng-deep .custom-spinner {
      color: #6366f1;
    }

    :host ::ng-deep .p-paginator {
      background: #f8fafc;
      border-top: 1px solid #e5e7eb;
      border-radius: 0 0 0.5rem 0.5rem;
    }

    /* ✅ Style the ifta label */
    :host ::ng-deep .p-iftalabel {
      margin-bottom: 0;
    }

    :host ::ng-deep .p-iftalabel label {
      color: #374151;
      font-weight: 500;
    }
  `],
  providers: [MessageService, ConfirmationService]
})
export class ActivitiesComponent implements OnInit {
  
  activities: ActivityViewDto[] = [];
  selectedDate: Date = new Date(); // ✅ Keep as Date object
  isLoading: boolean = false;

  constructor(
    private managerService: ManagerServiceService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.loadActivities();
  }

  loadActivities(): void {
    if (!this.selectedDate) {
      return;
    }

    this.isLoading = true;
    const dateString = this.formatDateForAPI(this.selectedDate);
    
    console.log('🔍 Loading activities for date:', dateString);
    
    this.managerService.getActivitiesByDate(dateString).subscribe({
      next: (activities) => {
        this.activities = activities || [];
        this.isLoading = false;
        console.log('✅ Activities loaded:', this.activities);
        
        if (this.activities.length == 0) {
          this.messageService.add({
            severity: 'info',
            summary: 'No Activities',
            detail: `No activities found for ${this.formatSelectedDate()}`,
            life: 1000
          });
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.activities = [];
        console.error('❌ Error loading activities:', error);
        
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load activities. Please try again.'
        });
      }
    });
  }

  onDateSelect(selectedDate: Date): void {
    console.log('📅 Date selected:', selectedDate);
    this.selectedDate = selectedDate;
    if (this.selectedDate) {
      setTimeout(() => {
        this.loadActivities();
      }, 100);
    }
  }

  selectToday(): void {
    this.selectedDate = new Date();
    this.loadActivities();
  }

  markAsReviewed(activity: ActivityViewDto): void {
    this.confirmationService.confirm({
      message: `Mark ${activity.userName}'s activity as reviewed?`,
      header: 'Review Confirmation',
      icon: 'pi pi-check-circle',
      accept: () => {
       this.managerService.markActivityAsReviewed(activity.activityId).subscribe({
         next: () => {
           activity.isReviewed = true;
           this.messageService.add({
             severity: 'success',
             summary: 'Success',
             detail: 'Activity marked as reviewed'
           });
         },
         error: (error) => {
           this.messageService.add({
             severity: 'error',
             summary: 'Error',
             detail: 'Failed to mark activity as reviewed'
           });
         }
       });
      }
    });
  }

  markAllAsReviewed(): void {
    const pendingActivities = this.activities.filter(a => !a.isReviewed);
    let activityIds = pendingActivities.map(a => a.activityId);
    if (pendingActivities.length === 0) {
      this.messageService.add({
        severity: 'info',
        summary: 'Info',
        detail: 'All activities are already reviewed'
      });
      return;
    }

    this.confirmationService.confirm({
      message: `Mark all ${pendingActivities.length} pending activities as reviewed?`,
      header: 'Review All Confirmation',
      icon: 'pi pi-check-circle',
      accept: () => {
        console.log('ActivityIds: ', activityIds);
        this.managerService.markAllActivitiesAsReviewed(activityIds).subscribe({
          next: (res) => {
            pendingActivities.forEach(activity => activity.isReviewed = true);
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: `All ${pendingActivities.length} activities marked as reviewed`
            });
          },
          error: (error) => {
            console.log('❌ Error marking activities as reviewed:', error.message);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to mark activities as reviewed'
            });
          }
        });
      }
    });
  }

  viewDetails(activity: ActivityViewDto): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Activity Details',
      detail: `${activity.userName} - ${activity.hoursWorked}h: ${activity.summary}`,
      life: 5000
    });
  }

  // Helper methods
  formatSelectedDate(): string {
    return this.selectedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDateForAPI(date: Date): string {
    // Backend expects YYYY-MM-DD format based on your database
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    return `${year}-${month}-${day}`; // Format: YYYY-MM-DD
  }

  // Stats methods
  getReviewedCount(): number {
    return this.activities.filter(a => a.isReviewed).length;
  }

  getPendingCount(): number {
    return this.activities.filter(a => !a.isReviewed).length;
  }

  getTotalHours(): number {
    return this.activities.reduce((total, activity) => total + activity.hoursWorked, 0);
  }

  getUniqueDepartments(): number {
    const departments = new Set(this.activities.map(a => a.department));
    return departments.size;
  }
}
