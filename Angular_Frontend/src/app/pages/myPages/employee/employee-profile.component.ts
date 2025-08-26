import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FileUploadModule } from 'primeng/fileupload';
import { ToastModule } from 'primeng/toast';
import { MessageModule } from 'primeng/message';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { AvatarModule } from 'primeng/avatar';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { EmployeeService } from '../../../myservices/employee/employee.service';
import { EmployeeInfo } from '../../../layout/component/app.topbar.employee';
import { TextareaModule } from 'primeng/textarea';

@Component({
    selector: 'app-employee-profile',
    standalone: true,
    imports: [
        CommonModule, FormsModule, RouterModule, ButtonModule, 
        InputTextModule,  PasswordModule, 
        IconFieldModule, InputIconModule, FileUploadModule, 
        ToastModule, MessageModule, CardModule, DividerModule, 
        AvatarModule, TagModule, TextareaModule
    ],
    template: `
        <p-toast></p-toast>
        <div class="min-h-screen bg-gray-50 py-8 px-4">
            <div class="max-w-5xl mx-auto">
                <!-- Header -->
                <div class="text-center mb-8">
                    <h1 class="text-3xl font-bold text-gray-900 mb-2">Employee Profile</h1>
                    <p class="text-gray-600">Manage your personal information and account settings</p>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <!-- Profile Picture & Company Info Section -->
                    <div class="lg:col-span-1">
                        <p-card styleClass="h-fit mb-6">
                            <div class="text-center">
                                <div class="mb-6">
                                    <div class="relative inline-block">
                                        <div *ngIf="profileImageUrl; else defaultAvatar" 
                                             class="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-white shadow-lg">
                                            <img [src]="profileImageUrl" alt="Profile" class="w-full h-full object-cover" />
                                        </div>
                                        <ng-template #defaultAvatar>
                                            <p-avatar
                                                [label]="userName ? userName.charAt(0).toUpperCase() : 'E'"
                                                size="xlarge"
                                                styleClass="w-32 h-32 text-4xl border-4 border-white shadow-lg"
                                                [style]="{ 'background-color': '#059669', color: 'white' }"
                                            >
                                            </p-avatar>
                                        </ng-template>
                                        <div class="absolute bottom-2 right-2 bg-white rounded-full p-2 shadow-md cursor-pointer hover:bg-gray-50 transition-colors" 
                                             (click)="fileUpload.choose()">
                                            <i class="pi pi-camera text-gray-600"></i>
                                        </div>
                                    </div>
                                </div>

                                <h3 class="text-xl font-semibold text-gray-900 mb-2">{{ userName || 'Employee Name' }}</h3>
                                <p class="text-gray-600 mb-4">{{ email || 'employee@company.com' }}</p>

                                <p-fileUpload
                                    #fileUpload
                                    mode="basic"
                                    name="profileImage"
                                    accept="image/*"
                                    [maxFileSize]="5000000"
                                    (onSelect)="onFileSelect($event)"
                                    [auto]="false"
                                    chooseLabel="Change Photo"
                                    chooseIcon="pi pi-upload"
                                    styleClass="w-full"
                                >
                                </p-fileUpload>

                                <small class="text-gray-500 block mt-2">Max file size: 5MB</small>
                            </div>
                        </p-card>

                        <!-- Company Information Card -->
                        <p-card *ngIf="employeeInfo">
                            <ng-template pTemplate="header">
                                <div class="p-4 pb-0">
                                    <h3 class="text-lg font-semibold text-gray-900 flex items-center">
                                        <i class="pi pi-building text-green-600 mr-2"></i>
                                        Company Information
                                    </h3>
                                </div>
                            </ng-template>

                            <div class="space-y-4">
                               <div class="bg-gray-50 rounded-lg p-3 text-sm font-medium text-gray-600">
                                Employee ID: <strong class="text-gray-900 font-semibold">{{ employeeInfo.employeeId }}</strong>
                               </div>

                                <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span class="text-sm font-medium text-gray-600">Position</span>
                                    <span class="text-sm font-semibold text-gray-900">{{ employeeInfo.position }}</span>
                                </div>

                                <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span class="text-sm font-medium text-gray-600">Department</span>
                                    <span class="text-sm font-semibold text-gray-900">{{ employeeInfo.department }}</span>
                                </div>

                                <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span class="text-sm font-medium text-gray-600">Hire Date</span>
                                    <span class="text-sm font-semibold text-gray-900">{{ formatDate(employeeInfo.hireDate) }}</span>
                                </div>

                                <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span class="text-sm font-medium text-gray-600">Status</span>
                                    <p-tag 
                                        [value]="employeeInfo.isActive ? 'Active' : 'Inactive'" 
                                        [severity]="employeeInfo.isActive ? 'success' : 'danger'">
                                    </p-tag>
                                </div>
                            </div>
                        </p-card>
                    </div>

                    <!-- Profile Information Section -->
                    <div class="lg:col-span-2">
                        <p-card>
                            <ng-template pTemplate="header">
                                <div class="p-6 pb-0">
                                    <h2 class="text-2xl font-semibold text-gray-900 mb-2">Personal Information</h2>
                                    <p class="text-gray-600">Update your personal details here</p>
                                </div>
                            </ng-template>

                            <form (ngSubmit)="updateProfile()" class="space-y-6">
                                <!-- Username -->
                                <div>
                                    <label for="username" class="block text-sm font-medium text-gray-700 mb-2">
                                        <i class="pi pi-user mr-2"></i>Username
                                    </label>
                                    <div class="relative">
                                        <p-iconfield class="w-full">
                                            <p-inputicon class="pi pi-user" />
                                            <input pInputText 
                                                   id="username" 
                                                   type="text" 
                                                   placeholder="Enter your username" 
                                                   class="w-full" 
                                                   [(ngModel)]="userName" 
                                                   name="userName" 
                                                   required 
                                                   #userNameModel="ngModel" />
                                        </p-iconfield>
                                        <div *ngIf="userNameModel.invalid && userNameModel.touched" 
                                             class="text-red-500 text-sm mt-1">
                                            Username is required!
                                        </div>
                                    </div>
                                </div>

                                <!-- Email -->
                                <div>
                                    <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
                                        <i class="pi pi-envelope mr-2"></i>Email Address
                                    </label>
                                    <div class="relative">
                                        <p-iconfield class="w-full">
                                            <p-inputicon class="pi pi-envelope" />
                                            <input pInputText 
                                                   id="email" 
                                                   type="email" 
                                                   placeholder="Enter your email" 
                                                   class="w-full" 
                                                   [(ngModel)]="email" 
                                                   name="email" 
                                                   required 
                                                   email 
                                                   #emailModel="ngModel" />
                                        </p-iconfield>
                                        <div *ngIf="emailModel.invalid && emailModel.touched" 
                                             class="text-red-500 text-sm mt-1">
                                            Please enter a valid email address!
                                        </div>
                                    </div>
                                </div>

                                <!-- Phone Number -->
                                <div>
                                    <label for="phoneNumber" class="block text-sm font-medium text-gray-700 mb-2">
                                        <i class="pi pi-phone mr-2"></i>Phone Number
                                    </label>
                                    <div class="relative">
                                        <p-iconfield class="w-full">
                                            <p-inputicon class="pi pi-phone" />
                                            <input pInputText
                                                   id="phoneNumber"
                                                   type="text"
                                                   placeholder="Enter your phone number"
                                                   class="w-full"
                                                   [(ngModel)]="phoneNumber"
                                                   name="phoneNumber"
                                                   minlength="11"
                                                   maxlength="11"
                                                   pattern="^0[0-9]{10}$"
                                                   #phoneNumberModel="ngModel" />
                                        </p-iconfield>
                                        <div *ngIf="phoneNumberModel.invalid && phoneNumberModel.touched" 
                                             class="text-red-500 text-sm mt-1">
                                            Phone number should start with 0 and be 11 characters long!
                                        </div>
                                    </div>
                                </div>

                                <!-- Address -->
                                <div>
                                    <label for="address" class="block text-sm font-medium text-gray-700 mb-2">
                                        <i class="pi pi-map-marker mr-2"></i>Address
                                    </label>
                                    <div class="relative">
                                        <textarea pInputTextarea
                                                  id="address"
                                                  placeholder="Enter your address"
                                                  class="w-full"
                                                  [(ngModel)]="address"
                                                  name="address"
                                                  rows="3"
                                                  #addressModel="ngModel">
                                        </textarea>
                                    </div>
                                </div>

                                <!-- Password -->
                                <div>
                                    <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
                                        <i class="pi pi-lock mr-2"></i>Password
                                    </label>
                                    <div class="relative">
                                        <p-password
                                            id="password"
                                            [(ngModel)]="password"
                                            name="password"
                                            placeholder="Enter new password (leave blank to keep current)"
                                            [toggleMask]="true"
                                            [fluid]="true"
                                            [feedback]="true"
                                            promptLabel="Choose a password"
                                            weakLabel="Too simple"
                                            mediumLabel="Average complexity"
                                            strongLabel="Complex password"
                                            #passwordModel="ngModel"
                                            pattern="^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*.,]).{6,}$">
                                        </p-password>
                                        <div *ngIf="passwordModel.invalid && passwordModel.touched && password" 
                                             class="text-red-500 text-sm mt-1">
                                            Password must contain at least 1 uppercase letter, 1 number, 1 special character and be at least 6 characters long!
                                        </div>
                                        <small class="text-gray-500 block mt-2">
                                            Leave empty if you don't want to change your password
                                        </small>
                                    </div>
                                </div>

                                <p-divider></p-divider>

                                <!-- Action Buttons -->
                                <div class="flex gap-4 pt-4">
                                    <p-button type="submit" 
                                              label="Update Profile" 
                                              icon="pi pi-check" 
                                              styleClass="flex-1" 
                                              [loading]="isLoading" 
                                              severity="success">
                                    </p-button>
                                    <p-button type="button" 
                                              label="Cancel" 
                                              icon="pi pi-times" 
                                              severity="secondary" 
                                              styleClass="flex-1" 
                                              (onClick)="goBack()">
                                    </p-button>
                                </div>
                            </form>
                        </p-card>
                    </div>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-card {
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                border: none;
            }

            :host ::ng-deep .p-card-header {
                border-bottom: 1px solid #e5e7eb;
            }

            :host ::ng-deep .p-fileupload-basic {
                width: 100%;
            }

            :host ::ng-deep .p-fileupload-basic .p-button {
                width: 100%;
                background: linear-gradient(45deg, #059669, #10b981);
                border: none;
            }

            :host ::ng-deep .p-fileupload-basic .p-button:hover {
                background: linear-gradient(45deg, #047857, #059669);
            }

            :host ::ng-deep .p-password input {
                width: 100%;
            }

            :host ::ng-deep .p-inputtext:focus,
            :host ::ng-deep .p-password input:focus,
            :host ::ng-deep .p-inputtextarea:focus {
                border-color: #059669;
                box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.1);
            }

            :host ::ng-deep .p-button {
                font-weight: 500;
            }

            :host ::ng-deep .p-inputtextarea {
                resize: vertical;
                min-height: 80px;
            }

            .profile-image-container {
                position: relative;
                display: inline-block;
            }

            .upload-overlay {
                position: absolute;
                bottom: 0;
                right: 0;
                background: white;
                border-radius: 50%;
                padding: 8px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .upload-overlay:hover {
                background: #f3f4f6;
                transform: scale(1.1);
            }
        `
    ],
    providers: [MessageService]
})
export class EmployeeProfileComponent implements OnInit {
    @ViewChild('userNameModel') userNameModel!: NgModel;
    @ViewChild('emailModel') emailModel!: NgModel;
    @ViewChild('phoneNumberModel') phoneNumberModel!: NgModel;
    @ViewChild('passwordModel') passwordModel!: NgModel;

    userName: string = '';
    email: string = '';
    phoneNumber: string = '';
    address: string = '';
    password: string = '';
    profileImage: File | null = null;
    profileImageUrl: string | null = null;
    employeeInfo: EmployeeInfo | null = null;
    isLoading: boolean = false;

    constructor(
        private employeeService: EmployeeService,
        private messageService: MessageService,
        private router: Router
    ) {}

    ngOnInit() {
        this.loadEmployeeInfo();
    }

    loadEmployeeInfo() {
        console.log('🔄 Loading employee info...');
        
        this.employeeService.getEmployeeInfo().subscribe({
            next: (employeeInfo: EmployeeInfo) => {
                console.log('👤 Loaded employee info:', employeeInfo);
                
                this.employeeInfo = employeeInfo;
                this.userName = employeeInfo.userName;
                this.email = employeeInfo.email;
                this.phoneNumber = employeeInfo.phoneNumber || '';
                this.address = employeeInfo.address || '';
                
                if (employeeInfo.profileImagePath) {
                    this.profileImageUrl = `https://localhost:7087${employeeInfo.profileImagePath}`;
                }
                
                console.log('📊 Updated component data:', {
                    userName: this.userName,
                    email: this.email,
                    phoneNumber: this.phoneNumber,
                    address: this.address,
                    profileImageUrl: this.profileImageUrl
                });
            },
            error: (err: any) => {
                console.error('❌ Error loading employee info:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load employee information'
                });
            }
        });
    }

    onFileSelect(event: any) {
        const file = event.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Invalid File',
                    detail: 'Please select an image file'
                });
                return;
            }

            // Validate file size (5MB)
            if (file.size > 5000000) {
                this.messageService.add({
                    severity: 'error',
                    summary: 'File Too Large',
                    detail: 'Please select an image smaller than 5MB'
                });
                return;
            }

            this.profileImage = file;

            // Create preview URL
            const reader = new FileReader();
            reader.onload = (e: any) => {
                this.profileImageUrl = e.target.result;
            };
            reader.readAsDataURL(file);

            this.messageService.add({
                severity: 'success',
                summary: 'Image Selected',
                detail: 'Profile image will be updated when you save changes'
            });
        }
    }

    updateProfile() {
        // Mark all fields as touched for validation
        this.userNameModel.control.markAsTouched();
        this.emailModel.control.markAsTouched();
        if (this.phoneNumber) {
            this.phoneNumberModel.control.markAsTouched();
        }
        if (this.password) {
            this.passwordModel.control.markAsTouched();
        }

        // Check validation
        const isValid = this.userNameModel.valid && 
                        this.emailModel.valid && 
                        (!this.phoneNumber || this.phoneNumberModel.valid) &&
                        (!this.password || this.passwordModel.valid);

        if (!isValid) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Validation Error',
                detail: 'Please fix all validation errors before submitting'
            });
            return;
        }

        this.isLoading = true;

        console.log('🚀 Updating employee profile with data:', {
            userName: this.userName,
            email: this.email,
            phoneNumber: this.phoneNumber,
            address: this.address,
            hasPassword: !!this.password,
            hasProfileImage: !!this.profileImage
        });

        // Create FormData for multipart form data
        const formData = new FormData();
        formData.append('UserName', this.userName);
        formData.append('Email', this.email);
        if (this.phoneNumber) {
            formData.append('PhoneNumber', this.phoneNumber);
        }
        if (this.address) {
            formData.append('Address', this.address);
        }
        if (this.password) {
            formData.append('Password', this.password);
        }
        if (this.profileImage) {
            formData.append('ProfileImg', this.profileImage);
        }

        // 🔍 Log FormData contents
        console.log('📦 FormData contents:');
        for (let pair of formData.entries()) {
            console.log(pair[0] + ':', pair[1]);
        }

        this.employeeService.updateEmployeeProfile(formData).subscribe({
            next: (response: any) => {
                console.log('✅ Update response:', response);
                
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'Profile updated successfully!'
                });

                // Clear password field and profile image
                this.password = '';
                this.profileImage = null;

                // Wait before reloading to ensure backend has committed changes
                setTimeout(() => {
                    console.log('⏱️ Reloading employee info after 2 seconds...');
                    this.loadEmployeeInfo();
                }, 2000);

                this.isLoading = false;
            },
            error: (err: any) => {
                this.isLoading = false;
                console.error('❌ Error updating profile:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: err.error?.message || 'Failed to update profile. Please try again.'
                });
            }
        });
    }

    formatDate(dateString: string): string {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            return dateString;
        }
    }

    goBack() {
        this.router.navigateByUrl('/statistics');
    }
}
