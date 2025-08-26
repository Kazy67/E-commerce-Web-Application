import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// PrimeNG imports
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CalendarModule } from 'primeng/calendar';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';

// Services (you'll need to create these)
import { AuthServiceService } from '../../../myservices/auth/auth-service.service';
import { TextareaModule } from 'primeng/textarea';
import { ManagerServiceService } from '../../../myservices/manager/manager-service.service';

export interface CreateMeetingDto {
  title: string;
  description?: string;
  startTime: string;
  endTime?: string;
  createdBy?: string;
}

@Component({
  selector: 'app-create-meeting',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    CalendarModule,
    ToastModule,
    CardModule,
    DividerModule
  ],
  template: `
    <p-toast></p-toast>
    
    <div class="min-h-screen bg-gray-50 p-6">
      <div class="max-w-4xl mx-auto">
        
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <img src="assets/images/meeting.png" class="w-15 h-17">
            </div>
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Create New Meeting</h1>
              <p class="text-gray-600">Schedule a meeting with your team</p>
            </div>
          </div>
          
          <!-- Breadcrumb -->
          <div class="flex items-center gap-2 text-sm text-gray-500">
            <span class="cursor-pointer hover:text-blue-600" (click)="navigateBack()">Dashboard</span>
            <i class="pi pi-chevron-right text-xs"></i>
            <span class="cursor-pointer hover:text-blue-600" (click)="navigateBack()">Meetings</span>
            <i class="pi pi-chevron-right text-xs"></i>
            <span class="text-gray-900">Create Meeting</span>
          </div>
        </div>

        <!-- Meeting Form -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Main Form -->
          <div class="lg:col-span-2">
            <p-card>
              <ng-template pTemplate="header">
                <div class="p-6 pb-0">
                  <h2 class="text-xl font-semibold text-gray-900 flex items-center gap-2">
                    <i class="pi pi-info-circle text-blue-600"></i>
                    Meeting Details
                  </h2>
                  <p class="text-gray-600 mt-1">Fill in the meeting information below</p>
                </div>
              </ng-template>

              <ng-template pTemplate="content">
                <form (ngSubmit)="createMeeting()" #meetingForm="ngForm" class="space-y-6">
                  
                  <!-- Meeting Title -->
                  <div>
                    <label for="title" class="block text-sm font-medium text-gray-700 mb-2">
                      Meeting Title <span class="text-red-500">*</span>
                    </label>
                    <input
                      id="title"
                      pInputText
                      [(ngModel)]="meetingData.title"
                      name="title"
                      required
                      placeholder="Enter meeting title..."
                      class="w-full"
                      [class.ng-invalid]="titleInput.invalid && titleInput.touched"
                      #titleInput="ngModel"
                    />
                    <div *ngIf="titleInput.invalid && titleInput.touched" class="text-red-500 text-sm mt-1">
                      Meeting title is required
                    </div>
                  </div>

                  <!-- Meeting Description -->
                  <div>
                    <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      id="description"
                      pInputTextarea
                      [(ngModel)]="meetingData.description"
                      name="description"
                      placeholder="Enter meeting description, agenda, or notes..."
                      [rows]="4"
                      class="w-full resize-none"
                    ></textarea>
                    <div class="text-xs text-gray-500 mt-1">
                      Optional: Add meeting agenda, topics to discuss, or any special notes
                    </div>
                  </div>

                  <!-- Date and Time Section -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <!-- Start Date & Time -->
                    <div>
                      <label for="startTime" class="block text-sm font-medium text-gray-700 mb-2">
                        Start Date & Time <span class="text-red-500">*</span>
                      </label>
                      <p-calendar
                        [(ngModel)]="startDateTime"
                        name="startTime"
                        required
                        [showTime]="true"
                        [hourFormat]="'24'"
                        placeholder="Select start date and time"
                        [minDate]="minDate"
                        dateFormat="dd/mm/yy"
                        class="w-full"
                        #startTimeInput="ngModel"
                      ></p-calendar>
                      <div *ngIf="startTimeInput.invalid && startTimeInput.touched" class="text-red-500 text-sm mt-1">
                        Start time is required
                      </div>
                    </div>

                    <!-- End Date & Time -->
                    <div>
                      <label for="endTime" class="block text-sm font-medium text-gray-700 mb-2">
                        End Date & Time
                      </label>
                      <p-calendar
                        [(ngModel)]="endDateTime"
                        name="endTime"
                        [showTime]="true"
                        [hourFormat]="'24'"
                        placeholder="Select end date and time"
                        [minDate]="startDateTime || minDate"
                        dateFormat="dd/mm/yy"
                        class="w-full"
                      ></p-calendar>
                      <div class="text-xs text-gray-500 mt-1">
                        Optional: Leave empty for open-ended meetings
                      </div>
                    </div>
                  </div>

                  <!-- Meeting Duration Preview -->
                  <div *ngIf="startDateTime && endDateTime" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div class="flex items-center gap-2 text-blue-800">
                      <i class="pi pi-clock"></i>
                      <span class="font-medium">Meeting Duration: {{ getMeetingDuration() }}</span>
                    </div>
                  </div>

                </form>
              </ng-template>
            </p-card>
          </div>

          <!-- Sidebar Info -->
          <div class="space-y-6">
            
            <!-- Quick Tips -->
            <p-card>
              <ng-template pTemplate="header">
                <div class="p-4 pb-0">
                  <h3 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <i class="pi pi-lightbulb text-yellow-600"></i>
                    Quick Tips
                  </h3>
                </div>
              </ng-template>

              <ng-template pTemplate="content">
                <div class="space-y-3 text-sm">
                  <div class="flex items-start gap-3">
                    <i class="pi pi-check-circle text-green-600 mt-0.5 text-xs"></i>
                    <span class="text-gray-700">Use clear, descriptive meeting titles</span>
                  </div>
                  <div class="flex items-start gap-3">
                    <i class="pi pi-check-circle text-green-600 mt-0.5 text-xs"></i>
                    <span class="text-gray-700">Add agenda items in the description</span>
                  </div>
                  <div class="flex items-start gap-3">
                    <i class="pi pi-check-circle text-green-600 mt-0.5 text-xs"></i>
                    <span class="text-gray-700">Schedule at least 15 minutes before</span>
                  </div>
                  <div class="flex items-start gap-3">
                    <i class="pi pi-check-circle text-green-600 mt-0.5 text-xs"></i>
                    <span class="text-gray-700">Consider time zones for remote attendees</span>
                  </div>
                </div>
              </ng-template>
            </p-card>

            <!-- Meeting Preview -->
            <p-card *ngIf="meetingData.title">
              <ng-template pTemplate="header">
                <div class="p-4 pb-0">
                  <h3 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <i class="pi pi-eye text-blue-600"></i>
                    Preview
                  </h3>
                </div>
              </ng-template>

              <ng-template pTemplate="content">
                <div class="space-y-3">
                  <div>
                    <div class="font-semibold text-gray-900">{{ meetingData.title }}</div>
                    <div *ngIf="meetingData.description" class="text-sm text-gray-600 mt-1">
                      {{ meetingData.description | slice:0:100 }}<span *ngIf="meetingData.description!.length > 100">...</span>
                    </div>
                  </div>
                  
                  <p-divider></p-divider>
                  
                  <div class="space-y-2 text-sm">
                    <div *ngIf="startDateTime" class="flex items-center gap-2">
                      <i class="pi pi-calendar text-blue-600"></i>
                      <span>{{ formatDateTime(startDateTime) }}</span>
                    </div>
                    <div *ngIf="endDateTime" class="flex items-center gap-2">
                      <i class="pi pi-clock text-green-600"></i>
                      <span>Until {{ formatDateTime(endDateTime) }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <i class="pi pi-user text-purple-600"></i>
                      <span>Created by {{ getUserName() }}</span>
                    </div>
                  </div>
                </div>
              </ng-template>
            </p-card>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="mt-8 flex gap-4 justify-end">
          <button
            pButton
            label="Cancel"
            icon="pi pi-times"
            (click)="navigateBack()"
            severity="secondary"
            [outlined]="true"
            class="px-6"
          ></button>
          
          <button
            pButton
            label="Create Meeting"
            icon="pi pi-check"
            (click)="createMeeting()"
            severity="success"
            [loading]="isCreating"
            [disabled]="!isFormValid()"
            class="px-6"
          ></button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host ::ng-deep .p-card {
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
      border: 1px solid #e5e7eb;
    }

    :host ::ng-deep .p-card .p-card-content {
      padding: 1.5rem;
    }

    :host ::ng-deep .p-inputtext,
    :host ::ng-deep .p-inputtextarea {
      border: 1px solid #d1d5db;
      border-radius: 0.5rem;
      padding: 0.75rem;
      transition: all 0.2s ease;
    }

    :host ::ng-deep .p-inputtext:focus,
    :host ::ng-deep .p-inputtextarea:focus {
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    :host ::ng-deep .p-inputtext.ng-invalid.ng-touched,
    :host ::ng-deep .p-inputtextarea.ng-invalid.ng-touched {
      border-color: #ef4444;
    }

    :host ::ng-deep .p-calendar {
      width: 100%;
    }

    :host ::ng-deep .p-calendar .p-inputtext {
      width: 100%;
    }

    :host ::ng-deep .p-button {
      border-radius: 0.5rem;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    :host ::ng-deep .p-divider {
      margin: 1rem 0;
    }
  `],
  providers: [MessageService]
})
export class CreateMeetingComponent implements OnInit {
  
  meetingData: CreateMeetingDto = {
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    createdBy: ''
  };

  startDateTime: Date = new Date();
  endDateTime: Date | null = null;
  minDate: Date = new Date();
  isCreating: boolean = false;

  constructor(
    private messageService: MessageService,
    private router: Router,
    private managerService: ManagerServiceService
  ) {
    // Set minimum date to today
    this.minDate.setHours(0, 0, 0, 0);
    
    // Set default start time to next hour
    const now = new Date();
    this.startDateTime = new Date(now.getTime() + 60 * 60 * 1000);
    this.startDateTime.setMinutes(0, 0, 0);
  }

  ngOnInit(): void {
    // Get current user info
    this.meetingData.createdBy = this.getUserName();
  }

  createMeeting(): void {
    if (!this.isFormValid()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill in all required fields'
      });
      return;
    }

    this.isCreating = true;

    // Convert dates to ISO strings
    this.meetingData.startTime = this.startDateTime.toISOString();
    if (this.endDateTime) {
      this.meetingData.endTime = this.endDateTime.toISOString();
    }

    this.managerService.createMeeting(this.meetingData).subscribe({
      next: (res) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Meeting Created!',
          detail: 'Your meeting has been scheduled successfully'
        });
        this.isCreating = false;
        //this.router.navigate(['/meetings']);
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Creation Failed',
          detail: 'Failed to create meeting. Please try again.'
        });
        this.isCreating = false;
      }
    });
  }

  isFormValid(): boolean {
    return !!(
      this.meetingData.title?.trim() &&
      this.startDateTime
    );
  }

  getMeetingDuration(): string {
    if (!this.startDateTime || !this.endDateTime) return '';
    
    const diffMs = this.endDateTime.getTime() - this.startDateTime.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    } else {
      return `${diffMinutes}m`;
    }
  }

  formatDateTime(date: Date): string {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getUserName(): string {
    return  'Manager';
  }

  navigateBack(): void {
    this.router.navigate(['/statistics']);
  }
}
