import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// PrimeNG imports
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { CalendarModule } from 'primeng/calendar';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { SkeletonModule } from 'primeng/skeleton';
import { MessageService } from 'primeng/api';

// Services
import { EmployeeService } from '../../../myservices/employee/employee.service';
import { UpdateInfoServiceService } from '../../../shared/update-info-service.service';

export interface MeetingDto {
  title: string;
  description?: string;
  startTime: string;
  endTime?: string;
  createdBy?: string;
}

export interface UserNotificationDto {
  userNotificationId: string;
  userId: string;
  isRead: boolean;
}

@Component({
  selector: 'app-meetings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    CardModule,
    TagModule,
    CalendarModule,
    InputTextModule,
    ToastModule,
    SkeletonModule,
  ],
  template: `
    <p-toast></p-toast>
    
    <div class="min-h-screen bg-gray-50 p-6">
      <div class="max-w-6xl mx-auto">
        
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <img src="assets/images/notification-bell.png" class="w-10 h-10">
              </div>
              <div>
                <h1 class="text-3xl font-bold text-gray-900">Office Meetings</h1>
                <p class="text-gray-600">View and manage upcoming meetings</p>
              </div>
            </div>
            
            <div class="flex gap-3">
              <button pButton 
                      label="Refresh" 
                      icon="pi pi-refresh" 
                      (click)="loadMeetings()" 
                      [loading]="isLoading"
                      severity="secondary" 
                      [outlined]="true">
              </button>
            </div>
          </div>
          
          <!-- Stats -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div class="bg-white rounded-lg p-4 border border-gray-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i class="pi pi-calendar text-blue-600"></i>
                </div>
                <div>
                  <div class="text-2xl font-bold text-blue-600">{{ meetings.length }}</div>
                  <div class="text-sm text-gray-600">Total Meetings</div>
                </div>
              </div>
            </div>
            
            <div class="bg-white rounded-lg p-4 border border-gray-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <i class="pi pi-clock text-green-600"></i>
                </div>
                <div>
                  <div class="text-2xl font-bold text-green-600">{{ getTodayMeetingsCount() }}</div>
                  <div class="text-sm text-gray-600">Today</div>
                </div>
              </div>
            </div>
            
            <div class="bg-white rounded-lg p-4 border border-gray-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <i class="pi pi-calendar-plus text-orange-600"></i>
                </div>
                <div>
                  <div class="text-2xl font-bold text-orange-600">{{ getThisWeekMeetingsCount() }}</div>
                  <div class="text-sm text-gray-600">This Week</div>
                </div>
              </div>
            </div>
            
            <!-- Update the notifications stats card -->
            <div class="bg-white rounded-lg p-4 border border-gray-200">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <i class="pi pi-bell text-red-600"></i>
                </div>
                <div>
                  <div class="text-2xl font-bold text-red-600">{{ getNotificationCount() }}</div>
                  <div class="text-sm text-gray-600">Unread Notifications</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div *ngIf="isLoading" class="space-y-4">
          <div *ngFor="let item of [1,2,3]" class="bg-white rounded-lg p-6 border border-gray-200">
            <div class="flex items-start gap-4">
              <p-skeleton shape="circle" size="3rem"></p-skeleton>
              <div class="flex-1 space-y-2">
                <p-skeleton width="60%" height="1.5rem"></p-skeleton>
                <p-skeleton width="40%" height="1rem"></p-skeleton>
                <p-skeleton width="80%" height="1rem"></p-skeleton>
              </div>
            </div>
          </div>
        </div>

        <!-- Meetings List -->
        <div *ngIf="!isLoading" class="space-y-4">
          
          <!-- No meetings state -->
          <div *ngIf="meetings.length === 0" class="bg-white rounded-lg p-12 border border-gray-200 text-center">
            <div class="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="pi pi-calendar text-gray-400 text-3xl"></i>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-2">No Upcoming Meetings</h3>
            <p class="text-gray-600 mb-4">You don't have any meetings scheduled at the moment.</p>
          </div>

          <!-- Meeting Cards -->
          <div *ngFor="let meeting of meetings; let i = index" 
               class="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300"
               [class.ring-2]="isToday(meeting.startTime)"
               [class.ring-blue-500]="isToday(meeting.startTime)"
               [class.bg-blue-50]="isToday(meeting.startTime)">
            
            <div class="p-6">
              <div class="flex items-start gap-4">
                
                <!-- Meeting Icon & Time -->
                <div class="flex-shrink-0">
                  <div class="w-16 h-16 rounded-lg flex flex-col items-center justify-center text-center"
                       [class.bg-blue-100]="!isToday(meeting.startTime)"
                       [class.text-blue-600]="!isToday(meeting.startTime)"
                       [class.bg-green-100]="isToday(meeting.startTime)"
                       [class.text-green-600]="isToday(meeting.startTime)">
                    <div class="text-xs font-bold">{{ formatDateShort(meeting.startTime) }}</div>
                    <div class="text-xs">{{ formatTimeShort(meeting.startTime) }}</div>
                  </div>
                </div>

                <!-- Meeting Details -->
                <div class="flex-1 min-w-0">
                  
                  <!-- Header -->
                  <div class="flex items-start justify-between mb-3">
                    <div>
                      <h3 class="text-xl font-semibold text-gray-900 mb-1">{{ meeting.title }}</h3>
                      <div class="flex items-center gap-4 text-sm text-gray-600">
                        <span class="flex items-center gap-1">
                          <i class="pi pi-clock"></i>
                          {{ formatDateTime(meeting.startTime) }}
                          <span *ngIf="meeting.endTime"> - {{ formatTime(meeting.endTime) }}</span>
                        </span>
                        <span *ngIf="meeting.createdBy" class="flex items-center gap-1">
                          <i class="pi pi-user"></i>
                          {{ meeting.createdBy }}
                        </span>
                      </div>
                    </div>
                    
                    <!-- Status Badge -->
                    <div>
                      <p-tag *ngIf="isToday(meeting.startTime)" 
                             value="Today" 
                             severity="success" 
                             [rounded]="true">
                      </p-tag>
                      <p-tag *ngIf="!isToday(meeting.startTime) && isThisWeek(meeting.startTime)" 
                             value="This Week" 
                             severity="info" 
                             [rounded]="true">
                      </p-tag>
                      <p-tag *ngIf="!isToday(meeting.startTime) && !isThisWeek(meeting.startTime)" 
                             value="Upcoming" 
                             severity="secondary" 
                             [rounded]="true">
                      </p-tag>
                    </div>
                  </div>

                  <!-- Description -->
                  <div *ngIf="meeting.description" class="mb-4">
                    <p class="text-gray-700 leading-relaxed">{{ meeting.description }}</p>
                  </div>

                  <!-- Meeting Duration -->
                  <div *ngIf="meeting.endTime" class="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <span class="flex items-center gap-1">
                      <i class="pi pi-hourglass"></i>
                      Duration: {{ getMeetingDuration(meeting.startTime, meeting.endTime) }}
                    </span>
                    <span class="flex items-center gap-1">
                      <i class="pi pi-calendar-times"></i>
                      {{ getTimeUntilMeeting(meeting.startTime) }}
                    </span>
                  </div>

                  <!-- Action Buttons -->
                  <div class="flex gap-3">
                    <button pButton 
                            label="Join Meeting" 
                            icon="pi pi-video" 
                            size="small"
                            severity="success"
                            [disabled]="!canJoinMeeting(meeting.startTime)">
                    </button>
                    <button pButton 
                            label="Add to Calendar" 
                            icon="pi pi-calendar-plus" 
                            size="small"
                            severity="secondary"
                            [outlined]="true"
                            (click)="addToCalendar(meeting)">
                    </button>
                    <button pButton 
                            label="Details" 
                            icon="pi pi-info-circle" 
                            size="small"
                            severity="secondary"
                            [outlined]="true"
                            (click)="showMeetingDetails(meeting)">
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Meeting countdown for today's meetings -->
            <div *ngIf="isToday(meeting.startTime)" 
                 class="bg-gradient-to-r from-blue-500 to-green-500 text-white px-6 py-3">
              <div class="flex items-center justify-between">
                <span class="font-medium">🕐 Meeting starts in: {{ getTimeUntilMeeting(meeting.startTime) }}</span>
                <button pButton 
                        label="Get Ready" 
                        icon="pi pi-bell" 
                        size="small"
                        severity="warning">
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host ::ng-deep .p-card {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      border: 1px solid #e5e7eb;
    }

    :host ::ng-deep .p-tag {
      font-weight: 500;
    }

    .meeting-card {
      transition: all 0.3s ease;
    }

    .meeting-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }

    .time-badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }

    .pulse {
      animation: pulse 2s infinite;
    }
  `],
  providers: [MessageService]
})
export class MeetingsComponent implements OnInit {
  
  meetings: MeetingDto[] = [];
  notifications: UserNotificationDto[] = [];
  isLoading: boolean = true;

  constructor(
    private employeeService: EmployeeService,
    private messageService: MessageService,
    private updateInfoService: UpdateInfoServiceService
  ) {}

  ngOnInit(): void {
    this.loadMeetings();
    this.loadNotifications();
  }

  loadMeetings(): void {
    this.isLoading = true;
    this.employeeService.getUpcomingMeetings().subscribe({
      next: (meetings) => {
        // Sort by start time (nearest first)
        this.meetings = meetings.sort((a, b) => 
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        );
        this.isLoading = false;
        console.log('✅ Meetings loaded:', this.meetings);
      },
      error: (error) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load meetings'
        });
        console.error('❌ Error loading meetings:', error);
      }
    });
  }

  loadNotifications(): void {
    this.employeeService.getUserNotifications().subscribe({
      next: (res) => {
        this.notifications = res;

        this.markNotificationsAsRead();
      },
      error: (error) => {
        console.error('❌ Error loading notifications:', error);
        // Set empty array on error
        this.notifications = [];
      }
    });
  }

  markNotificationsAsRead(): void {
    if (this.notifications.length > 0) {
      let notificationIds = this.notifications.map((n) => n.userNotificationId); 
      console.log('📩 Marking notifications as read:', notificationIds);
      this.employeeService.markNotificationsAsRead(notificationIds).subscribe({
        next: () => {
          console.log('✅ Notifications marked as read');
          this.notifications = [];
          this.messageService.add({
            severity: 'info',
            summary: 'Information',
            detail: 'Notifications marked as read'
          });
          this.updateInfoService.notifyNotificationsCountUpdate();
        },
        error: (error) => {
          console.error('❌ Error marking notifications as read:', error);
        }
      });
    }
  }

  // ✅ Simple getter for notification count
  getNotificationCount(): number {
    return this.notifications.length;
  }

  // Helper Methods
  isToday(dateString: string): boolean {
    const date = new Date(dateString);
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }

  isThisWeek(dateString: string): boolean {
    const date = new Date(dateString);
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    const weekEnd = new Date(today.setDate(today.getDate() - today.getDay() + 6));
    return date >= weekStart && date <= weekEnd;
  }

  getTodayMeetingsCount(): number {
    return this.meetings.filter(meeting => this.isToday(meeting.startTime)).length;
  }

  getThisWeekMeetingsCount(): number {
    return this.meetings.filter(meeting => this.isThisWeek(meeting.startTime)).length;
  }

  formatDateTime(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatTime(dateString: string): string {
    return new Date(dateString).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDateShort(dateString: string): string {
    const date = new Date(dateString);
    return date.getDate().toString();
  }

  formatTimeShort(dateString: string): string {
    return new Date(dateString).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getMeetingDuration(startTime: string, endTime: string): string {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    } else {
      return `${diffMinutes}m`;
    }
  }

  getTimeUntilMeeting(startTime: string): string {
    const meetingTime = new Date(startTime);
    const now = new Date();
    const diffMs = meetingTime.getTime() - now.getTime();
    
    if (diffMs < 0) return 'Started';
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 24) {
      const days = Math.floor(diffHours / 24);
      return `${days} day(s)`;
    } else if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    } else {
      return `${diffMinutes}m`;
    }
  }

  canJoinMeeting(startTime: string): boolean {
    const meetingTime = new Date(startTime);
    const now = new Date();
    const diffMs = meetingTime.getTime() - now.getTime();
    // Allow joining 15 minutes before
    return diffMs <= 15 * 60 * 1000 && diffMs > -30 * 60 * 1000;
  }

  addToCalendar(meeting: MeetingDto): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Calendar',
      detail: 'Adding to calendar...'
    });
  }

  showMeetingDetails(meeting: MeetingDto): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Meeting Details',
      detail: `${meeting.title} - ${this.formatDateTime(meeting.startTime)}`
    });
  }
}
