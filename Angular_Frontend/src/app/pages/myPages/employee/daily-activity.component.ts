import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// PrimeNG imports
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { DropdownModule } from 'primeng/dropdown';
import { MessageService, ConfirmationService } from 'primeng/api';

// Services
import { EmployeeService } from '../../../myservices/employee/employee.service';
import { TextareaModule } from 'primeng/textarea';

export interface DailyActivityDto {
    activityId?: string;
    workDate: string;
    hoursWorked: number;
    summary: string;
    isReviewed: string;
}

export interface UpdateActivityDto {
  activityId: string;
  hoursWorked: number;
  summary: string;
}

interface CalendarDay {
    date: Date;
    dayNumber: number;
    hasActivity: boolean;
    activity?: DailyActivityDto;
    isToday: boolean;
    isCurrentMonth: boolean;
}

@Component({
    selector: 'app-daily-activity',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonModule, CalendarModule, DialogModule, InputTextModule, TextareaModule, InputNumberModule, ToastModule, ConfirmDialogModule, TagModule, CardModule, DropdownModule],
    template: `
        <p-toast></p-toast>
        <p-confirmDialog></p-confirmDialog>

        <!-- Activity Form Dialog -->
        <p-dialog [header]="isEditMode ? 'Edit Activity' : 'Add New Activity'" [(visible)]="showActivityDialog" [modal]="true" [style]="{ width: '600px' }" [closable]="true">
            <form (ngSubmit)="saveActivity()" #activityForm="ngForm">
                <div class="space-y-4">
                    <!-- Work Date -->
                    <div>
                        <label for="workDate" class="block text-sm font-medium text-gray-700 mb-2"> Work Date <span class="text-red-500">*</span> </label>
                        <p-calendar [(ngModel)]="selectedDate" name="workDate" required dateFormat="dd/mm/yy" [showIcon]="true" [iconDisplay]="'input'" placeholder="Select work date" class="w-full" #workDateInput="ngModel"> </p-calendar>
                        <div *ngIf="workDateInput.invalid && workDateInput.touched" class="text-red-500 text-sm mt-1">Work date is required</div>
                    </div>

                    <!-- Hours Worked -->
                    <div>
                        <label for="hoursWorked" class="block text-sm font-medium text-gray-700 mb-2"> Hours Worked <span class="text-red-500">*</span> </label>
                        <p-inputNumber
                            [(ngModel)]="activityData.hoursWorked"
                            name="hoursWorked"
                            required
                            mode="decimal"
                            [min]="0"
                            [max]="24"
                            [minFractionDigits]="1"
                            [maxFractionDigits]="2"
                            placeholder="Enter hours worked"
                            suffix=" hours"
                            class="w-full"
                            #hoursInput="ngModel"
                        >
                        </p-inputNumber>
                        <div *ngIf="hoursInput.invalid && hoursInput.touched" class="text-red-500 text-sm mt-1">Hours worked is required</div>
                    </div>

                    <!-- Summary -->
                    <div>
                        <label for="summary" class="block text-sm font-medium text-gray-700 mb-2"> Work Summary <span class="text-red-500">*</span> </label>
                        <textarea pInputTextarea [(ngModel)]="activityData.summary" name="summary" required placeholder="Describe what you worked on today..." [rows]="4" class="w-full resize-none" #summaryInput="ngModel"> </textarea>
                        <div *ngIf="summaryInput.invalid && summaryInput.touched" class="text-red-500 text-sm mt-1">Work summary is required</div>
                        <div class="text-xs text-gray-500 mt-1">Be specific about tasks completed, challenges faced, and achievements</div>
                    </div>

                    <!-- Review Status (for editing only) -->
                   
                </div>
            </form>

            <ng-template pTemplate="footer">
                <div class="flex gap-2">
                    <p-button label="Cancel" icon="pi pi-times" (onClick)="showActivityDialog = false" severity="secondary" [outlined]="true"> </p-button>
                    <p-button [label]="isEditMode ? 'Update Activity' : 'Save Activity'" icon="pi pi-check" (onClick)="saveActivity()" severity="success" [loading]="isSaving" [disabled]="!activityForm.valid"> </p-button>
                </div>
            </ng-template>
        </p-dialog>

        <div class="min-h-screen bg-gray-50 p-6">
            <div class="max-w-7xl mx-auto">
                <!-- Header -->
                <div class="mb-8">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-4">
                            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <img src="assets/images/activity.png" class="w-11 h-11" />
                            </div>
                            <div>
                                <h1 class="text-3xl font-bold text-gray-900">Daily Activities</h1>
                                <p class="text-gray-600">Track your daily work activities and hours</p>
                            </div>
                        </div>

                        <div class="flex gap-3">
                            <p-button label="Add Activity" icon="pi pi-plus" (onClick)="openAddActivityDialog()" severity="success"> </p-button>
                            <p-button label="Refresh" icon="pi pi-refresh" (onClick)="loadActivities()" [loading]="isLoading" severity="secondary" [outlined]="true"> </p-button>
                        </div>
                    </div>

                    <!-- Stats -->
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                        <div class="bg-white rounded-lg p-4 border border-gray-200">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                    <i class="pi pi-check-circle text-green-600"></i>
                                </div>
                                <div>
                                    <div class="text-2xl font-bold text-green-600">{{ getActiveDaysCount() }}</div>
                                    <div class="text-sm text-gray-600">Active Days</div>
                                </div>
                            </div>
                        </div>

                        <div class="bg-white rounded-lg p-4 border border-gray-200">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <i class="pi pi-clock text-blue-600"></i>
                                </div>
                                <div>
                                    <div class="text-2xl font-bold text-blue-600">{{ getTotalHours() }}</div>
                                    <div class="text-sm text-gray-600">Total Hours</div>
                                </div>
                            </div>
                        </div>

                        <div class="bg-white rounded-lg p-4 border border-gray-200">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                    <i class="pi pi-chart-line text-orange-600"></i>
                                </div>
                                <div>
                                    <div class="text-2xl font-bold text-orange-600">{{ getAverageHours() }}</div>
                                    <div class="text-sm text-gray-600">Avg Hours/Day</div>
                                </div>
                            </div>
                        </div>

                        <div class="bg-white rounded-lg p-4 border border-gray-200">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                    <i class="pi pi-eye text-purple-600"></i>
                                </div>
                                <div>
                                    <div class="text-2xl font-bold text-purple-600">{{ getReviewedCount() }}</div>
                                    <div class="text-sm text-gray-600">Reviewed</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Calendar Navigation -->
                <div class="bg-white rounded-lg p-6 mb-6 border border-gray-200">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-xl font-semibold text-gray-900">{{ getMonthYearString() }}</h2>
                        <div class="flex gap-2">
                            <p-button icon="pi pi-chevron-left" (onClick)="previousMonth()" severity="secondary" [outlined]="true" size="small"> </p-button>
                            <p-button label="Today" (onClick)="goToToday()" severity="info" [outlined]="true" size="small"> </p-button>
                            <p-button icon="pi pi-chevron-right" (onClick)="nextMonth()" severity="secondary" [outlined]="true" size="small"> </p-button>
                        </div>
                    </div>

                    <!-- Calendar Grid -->
                    <div class="grid grid-cols-7 gap-2">
                        <!-- Day Headers -->
                        <div *ngFor="let day of dayHeaders" class="text-center text-sm font-medium text-gray-500 py-2">
                            {{ day }}
                        </div>

                        <!-- Calendar Days -->
                        <div
                            *ngFor="let day of calendarDays"
                            class="relative aspect-square border border-gray-200 rounded-lg cursor-pointer transition-all duration-200 hover:border-blue-300"
                            [class.bg-gray-50]="!day.isCurrentMonth"
                            [class.bg-white]="day.isCurrentMonth && !isSelectedDate(day.date)"
                            [class.bg-blue-50]="isSelectedDate(day.date)"
                            [class.border-blue-500]="day.isToday || isSelectedDate(day.date)"
                            [class.border-blue-300]="isSelectedDate(day.date) && !day.isToday"
                            [class.shadow-md]="day.isToday || isSelectedDate(day.date)"
                            [class.ring-2]="isSelectedDate(day.date)"
                            [class.ring-blue-300]="isSelectedDate(day.date)"
                            (click)="selectDate(day.date)"
                        >
                            <!-- Day Number -->
                            <div
                                class="absolute top-2 left-2 text-sm font-medium"
                                [class.text-gray-400]="!day.isCurrentMonth"
                                [class.text-gray-900]="day.isCurrentMonth && !day.isToday && !isSelectedDate(day.date)"
                                [class.text-blue-600]="day.isToday"
                                [class.text-blue-700]="isSelectedDate(day.date) && !day.isToday"
                                [class.font-bold]="isSelectedDate(day.date) || day.isToday"
                            >
                                {{ day.dayNumber }}
                            </div>

                            <!-- Selected Date Badge -->
                            <div *ngIf="isSelectedDate(day.date) && !day.isToday" class="absolute top-1 right-1">
                                <div class="w-2 h-2 bg-blue-600 rounded-full"></div>
                            </div>

                            <!-- Today Badge -->
                            <div *ngIf="day.isToday" class="absolute top-1 right-1">
                                <div class="w-2 h-2 bg-blue-500 rounded-full pulse"></div>
                            </div>

                            <!-- Activity Status -->
                            <div class="absolute bottom-2 left-2 right-2">
                                <!-- Has Activity - Green -->
                                <div *ngIf="day.hasActivity" class="w-full h-1.5 bg-green-500 rounded-full mb-1"></div>

                                <!-- No Activity - Red -->
                                <div *ngIf="!day.hasActivity && day.isCurrentMonth && isPastOrToday(day.date)" class="w-full h-1.5 bg-red-500 rounded-full mb-1"></div>

                                <div *ngIf="day.date > today" class="w-full h-1.5 bg-sky-500 rounded-full mb-1"></div>

                                <!-- Activity Hours (if has activity) -->
                                <div *ngIf="day.hasActivity" class="text-xs text-green-600 font-medium text-center">{{ day.activity?.hoursWorked }}h</div>
                            </div>

                            <!-- Review Status -->
                            <div *ngIf="day.hasActivity" class="absolute top-3 right-1">
                                <p-tag [value]="day.activity?.isReviewed === 'True' ? 'R' : 'P'" [severity]="day.activity?.isReviewed === 'True' ? 'success' : 'warn'" [rounded]="true" class="text-xs"> </p-tag>
                            </div>
                        </div>
                    </div>

                    <!-- Legend -->
                    <div class="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-200 text-sm">
                        <div class="flex items-center gap-2">
                            <div class="w-3 h-3 bg-green-500 rounded"></div>
                            <span class="text-gray-600">Has Activity</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-3 h-3 bg-red-500 rounded"></div>
                            <span class="text-gray-600">No Activity</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <p-tag value="R" severity="success" [rounded]="true" class="text-xs"></p-tag>
                            <span class="text-gray-600">Reviewed</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <p-tag value="P" severity="warn" [rounded]="true" class="text-xs"></p-tag>
                            <span class="text-gray-600">Pending Review</span>
                        </div>
                    </div>
                </div>

                <!-- Activities List for Selected Date -->
                <div *ngIf="selectedDateActivities.length > 0" class="bg-white rounded-lg p-6 border border-gray-200">
                    <h3 class="text-lg font-semibold text-gray-900 mb-4">Activities for {{ formatSelectedDate() }}</h3>

                    <div *ngFor="let activity of selectedDateActivities" class="border border-gray-200 rounded-lg p-4 mb-4 hover:shadow-md transition-shadow">
                        <div class="flex items-start justify-between">
                            <div class="flex-1">
                                <div class="flex items-center gap-3 mb-2">
                                    <h4 class="font-medium text-gray-900">{{ formatDate(activity.workDate) }}</h4>
                                    <p-tag [value]="activity.hoursWorked + ' hours'" severity="info" [rounded]="true"> </p-tag>
                                    <p-tag [value]="activity.isReviewed === 'True' ? 'Reviewed' : 'Pending Review'" [severity]="activity.isReviewed === 'True' ? 'success' : 'warn'" [rounded]="true"> </p-tag>
                                </div>

                                <p class="text-gray-700 leading-relaxed">{{ activity.summary }}</p>
                            </div>

                            <div class="flex gap-2 ml-4">
                                <p-button icon="pi pi-pencil" (onClick)="editActivity(activity)" size="small" severity="info" [outlined]="true" pTooltip="Edit Activity"> </p-button>
                                <p-button icon="pi pi-trash" (onClick)="deleteActivity(activity)" size="small" severity="danger" [outlined]="true" pTooltip="Delete Activity"> </p-button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- No Activities Message -->
                <div *ngIf="selectedDate && selectedDateActivities.length === 0" class="bg-white rounded-lg p-8 border border-gray-200 text-center">
                    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="pi pi-calendar-times text-gray-400 text-2xl"></i>
                    </div>
                    <h3 class="text-lg font-medium text-gray-900 mb-2">No Activities Found</h3>
                    <p class="text-gray-600 mb-4">No activities recorded for {{ formatSelectedDate() }}</p>
                    <p-button label="Add Activity" icon="pi pi-plus" (onClick)="openAddActivityDialog()" severity="success"> </p-button>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-calendar .p-inputtext {
                width: 100%;
            }

            :host ::ng-deep .p-inputnumber .p-inputtext {
                width: 100%;
            }

            .aspect-square {
                aspect-ratio: 1;
                min-height: 80px;
            }

            .calendar-day {
                transition: all 0.2s ease;
            }

            .calendar-day:hover {
                transform: translateY(-1px);
            }

            @keyframes pulse {
                0%,
                100% {
                    opacity: 1;
                }
                50% {
                    opacity: 0.7;
                }
            }

            .pulse {
                animation: pulse 2s infinite;
            }

            /* ✅ Add selected day highlighting */
            .selected-day {
                background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
                color: white;
                transform: scale(1.02);
            }

            .selected-day .day-number {
                color: white !important;
                font-weight: bold;
            }
        `
    ],
    providers: [MessageService, ConfirmationService]
})
export class DailyActivityComponent implements OnInit {
    activities: DailyActivityDto[] = [];
    calendarDays: CalendarDay[] = [];
    selectedDate: Date = new Date();
    selectedDateActivities: DailyActivityDto[] = [];
    currentDate: Date = new Date();
    today: Date = new Date();

    showActivityDialog: boolean = false;
    isEditMode: boolean = false;
    isLoading: boolean = false;
    isSaving: boolean = false;

    activityData: DailyActivityDto = {
        workDate: '',
        hoursWorked: 0,
        summary: '',
        isReviewed: 'false'
    };

    dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    reviewStatusOptions = [
        { label: 'Pending Review', value: 'false' },
        { label: 'Reviewed', value: 'true' }
    ];

    constructor(
        private employeeService: EmployeeService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {}

    ngOnInit(): void {
        this.loadActivities();
        this.selectDate(new Date()); 
    }

    loadActivities(): void {
        this.isLoading = true;
      this.employeeService.getDailyActivities().subscribe({
        next: (res) => {
          this.activities = res;
          this.generateCalendar();
          this.updateSelectedDateActivities();
          this.isLoading = false;
          console.log('Daily Activities: ', res);
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load activities'
          });
          this.isLoading = false;
        }
      });
    }

    generateCalendar(): void {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        this.calendarDays = [];
        const currentDate = new Date(startDate);

        for (let i = 0; i < 42; i++) {
            const activity = this.getActivityForDate(currentDate);

            this.calendarDays.push({
                date: new Date(currentDate),
                dayNumber: currentDate.getDate(),
                hasActivity: !!activity,
                activity: activity,
                isToday: this.isToday(currentDate),
                isCurrentMonth: currentDate.getMonth() === month
            });

            currentDate.setDate(currentDate.getDate() + 1);
        }
    }

    getActivityForDate(date: Date): DailyActivityDto | undefined {
        return this.activities.find((activity) => {
            const activityDate = new Date(activity.workDate);
            return activityDate.toDateString() === date.toDateString();
        });
    }

    isToday(date: Date): boolean {
        return date.toDateString() === new Date().toDateString();
    }

    isPastOrToday(date: Date): boolean {
        return date <= new Date();
    }

    // Add this method to check if a date is selected
    isSelectedDate(date: Date): boolean {
        return date.toDateString() === this.selectedDate.toDateString();
    }

    selectDate(date: Date): void {
        if (date > this.today) {
            return;
        }
        this.selectedDate = date;
        this.updateSelectedDateActivities();

        // Optional: Show toast message for selected date
        this.messageService.add({
            severity: 'info',
            summary: 'Date Selected',
            detail: `Selected: ${this.formatSelectedDate()}`,
            life: 2000
        });
    }

    updateSelectedDateActivities(): void {
        this.selectedDateActivities = this.activities.filter((activity) => {
            const activityDate = new Date(activity.workDate);
            return activityDate.toDateString() === this.selectedDate.toDateString();
        });
    }

    openAddActivityDialog(): void {
        this.isEditMode = false;
        this.activityData = {
            workDate: this.selectedDate.toISOString(),
            hoursWorked: 8,
            summary: '',
            isReviewed: 'false'
        };
        this.showActivityDialog = true;
    }

    // Update editActivity to preserve the workDate as Date object
    editActivity(activity: DailyActivityDto): void {
        this.isEditMode = true;
        this.activityData = { ...activity };
        this.showActivityDialog = true;
    }

    saveActivity(): void {
        this.isSaving = true;

        this.activityData.workDate = this.selectedDate.toISOString();

        setTimeout(() => {
            if (this.isEditMode) {
                const index = this.activities.findIndex((a) => a.activityId === this.activityData.activityId);
                if (index !== -1) {
                    this.activities[index] = { ...this.activityData };
                }
                const updateActivity: UpdateActivityDto = {
                    activityId: this.activityData.activityId,
                    hoursWorked: this.activityData.hoursWorked,
                    summary: this.activityData.summary
                };
                console.log('Updating activity:', updateActivity);
                this.employeeService.updateDailyActivity(updateActivity).subscribe({
                  next: (res) => {
                    console.log('Activity updated:', res);
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Success',
                        detail: 'Activity updated successfully'
                    });
                  },
                  error: (err) => {
                    console.error('Error updating activity:', err);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Error occurred while updating activity'
                    });
                  }
                });
            } else {
                this.employeeService.addDailyActivity(this.activityData).subscribe({
                    next: (res) => {
                        console.log('Activity saved:', res);
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Success',
                            detail: 'Activity saved successfully'
                        });
                        this.ngOnInit();
                    },
                    error: (err) => {
                        console.error('Error saving activity:', err);
                        this.messageService.add({
                            severity: 'error',
                            summary: 'Error',
                            detail: 'Error occurred while saving activity'
                        });
                    }
                });
            }

            this.generateCalendar();
            this.updateSelectedDateActivities();
            this.showActivityDialog = false;
            this.isSaving = false;
        }, 1000);
    }

    deleteActivity(activity: DailyActivityDto): void {
        this.confirmationService.confirm({
            message: 'Are you sure you want to delete this activity?',
            header: 'Delete Confirmation',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.activities = this.activities.filter((a) => a.activityId !== activity.activityId);
                this.generateCalendar();
                this.updateSelectedDateActivities();
               this.employeeService.deleteDailyActivity(activity.activityId).subscribe({
                   next: (res) => {
                       console.log('Activity deleted:', res);
                       this.messageService.add({
                           severity: 'success',
                           summary: 'Success',
                           detail: 'Activity deleted successfully'
                       });
                   },
                   error: (err) => {
                       console.error('Error deleting activity:', err);
                       this.messageService.add({
                           severity: 'error',
                           summary: 'Error',
                           detail: 'Error occurred while deleting activity'
                       });
                   }
               });
            }
        });
    }

    // Navigation methods
    previousMonth(): void {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.generateCalendar();
    }

    nextMonth(): void {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.generateCalendar();
    }

    goToToday(): void {
        this.currentDate = new Date();
        this.selectedDate = new Date();
        this.generateCalendar();
        this.updateSelectedDateActivities();
    }

    // Helper methods
    getMonthYearString(): string {
        return this.currentDate.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
    }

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
            year: 'numeric'
        });
    }

    // Stats methods
    getActiveDaysCount(): number {
        return this.activities.length;
    }

    getTotalHours(): number {
        return this.activities.reduce((total, activity) => total + activity.hoursWorked, 0);
    }

    getAverageHours(): string {
        const total = this.getTotalHours();
        const days = this.getActiveDaysCount();
        return days > 0 ? (total / days).toFixed(1) : '0.0';
    }

    getReviewedCount(): number {
        return this.activities.filter((activity) => activity.isReviewed === 'true' || activity.isReviewed === 'True').length;
    }
}
