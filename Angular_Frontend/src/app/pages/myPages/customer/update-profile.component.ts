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
import { MessageService } from 'primeng/api';
import { CustomerServiceService } from '../../../myservices/customer/customer-service.service';
import { UserInfo } from '../../../layout/component/app.topbar';

@Component({
    selector: 'app-update-profile',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, ButtonModule, InputTextModule, PasswordModule, IconFieldModule, InputIconModule, FileUploadModule, ToastModule, MessageModule, CardModule, DividerModule, AvatarModule],
    template: `
        <p-toast></p-toast>
        <div class="min-h-screen bg-gray-50 py-8 px-4">
            <div class="max-w-4xl mx-auto">
                <!-- Header -->
                <div class="text-center mb-8">
                    <h1 class="text-3xl font-bold text-gray-900 mb-2">Update Profile</h1>
                    <p class="text-gray-600">Manage your personal information and account settings</p>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <!-- Profile Picture Section -->
                    <div class="lg:col-span-1">
                        <p-card styleClass="h-fit">
                            <div class="text-center">
                                <div class="mb-6">
                                    <div class="relative inline-block">
                                        <div *ngIf="profileImageUrl; else defaultAvatar" class="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-white shadow-lg">
                                            <img [src]="profileImageUrl" alt="Profile" class="w-full h-full object-cover" />
                                        </div>
                                        <ng-template #defaultAvatar>
                                            <p-avatar
                                                [label]="userName ? userName.charAt(0).toUpperCase() : 'U'"
                                                size="xlarge"
                                                styleClass="w-32 h-32 text-4xl border-4 border-white shadow-lg"
                                                [style]="{ 'background-color': '#6366f1', color: 'white' }"
                                            >
                                            </p-avatar>
                                        </ng-template>
                                        <div class="absolute bottom-2 right-2 bg-white rounded-full p-2 shadow-md cursor-pointer hover:bg-gray-50 transition-colors" (click)="fileUpload.choose()">
                                            <i class="pi pi-camera text-gray-600"></i>
                                        </div>
                                    </div>
                                </div>

                                <h3 class="text-xl font-semibold text-gray-900 mb-2">{{ userName || 'User Name' }}</h3>
                                <p class="text-gray-600 mb-4">{{ email || 'user@email.com' }}</p>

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
                                    <label for="username" class="block text-sm font-medium text-gray-700 mb-2"> <i class="pi pi-user mr-2"></i>Username </label>
                                    <div class="relative">
                                        <p-iconfield class="w-full">
                                            <p-inputicon class="pi pi-user" />
                                            <input pInputText id="username" type="text" placeholder="Enter your username" class="w-full" [(ngModel)]="userName" name="userName" required #userNameModel="ngModel" />
                                        </p-iconfield>
                                        <div *ngIf="userNameModel.invalid && userNameModel.touched" class="text-red-500 text-sm mt-1">Username is required!</div>
                                    </div>
                                </div>

                                <!-- Email -->
                                <div>
                                    <label for="email" class="block text-sm font-medium text-gray-700 mb-2"> <i class="pi pi-envelope mr-2"></i>Email Address </label>
                                    <div class="relative">
                                        <p-iconfield class="w-full">
                                            <p-inputicon class="pi pi-envelope" />
                                            <input pInputText id="email" type="email" placeholder="Enter your email" class="w-full" [(ngModel)]="email" name="email" required email #emailModel="ngModel" />
                                        </p-iconfield>
                                        <div *ngIf="emailModel.invalid && emailModel.touched" class="text-red-500 text-sm mt-1">Please enter a valid email address!</div>
                                    </div>
                                </div>

                                <!-- Phone Number -->
                                <div>
                                    <label for="phoneNumber" class="block text-sm font-medium text-gray-700 mb-2"> <i class="pi pi-phone mr-2"></i>Phone Number </label>
                                    <div class="relative">
                                        <p-iconfield class="w-full">
                                            <p-inputicon class="pi pi-phone" />
                                            <input
                                                pInputText
                                                id="phoneNumber"
                                                type="text"
                                                placeholder="Enter your phone number"
                                                class="w-full"
                                                [(ngModel)]="phoneNumber"
                                                name="phoneNumber"
                                                required
                                                minlength="11"
                                                maxlength="11"
                                                pattern="^0[0-9]{10}$"
                                                #phoneNumberModel="ngModel"
                                            />
                                        </p-iconfield>
                                        <div *ngIf="phoneNumberModel.invalid && phoneNumberModel.touched" class="text-red-500 text-sm mt-1">Phone number should start with 0 and be 11 characters long!</div>
                                    </div>
                                </div>

                                <!-- Password -->
                                <div>
                                    <label for="password" class="block text-sm font-medium text-gray-700 mb-2"> <i class="pi pi-lock mr-2"></i>Password </label>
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
                                            pattern="^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*.,]).{6,}$"
                                        ></p-password>
                                        <div *ngIf="passwordModel.invalid && passwordModel.touched && password" class="text-red-500 text-sm mt-1">
                                            Password must contain at least 1 uppercase letter, 1 number, 1 special character and be at least 6 characters long!
                                        </div>
                                        <small class="text-gray-500 block mt-2"> Leave empty if you don't want to change your password </small>
                                    </div>
                                </div>

                                <p-divider></p-divider>

                                <!-- Action Buttons -->
                                <div class="flex gap-4 pt-4">
                                    <p-button type="submit" label="Update Profile" icon="pi pi-check" styleClass="flex-1" [loading]="isLoading" severity="success"> </p-button>
                                    <p-button type="button" label="Cancel" icon="pi pi-times" severity="secondary" styleClass="flex-1" (onClick)="goBack()"> </p-button>
                                </div>
                            </form>
                        </p-card>
                    </div>
                </div>

                <!-- Address Information Section -->
                <div class="mt-8">
                    <p-card>
                        <ng-template pTemplate="header">
                            <div class="p-6 pb-0">
                                <h2 class="text-2xl font-semibold text-gray-900 mb-2">Address Information</h2>
                                <p class="text-gray-600">Your current delivery address</p>
                            </div>
                        </ng-template>

                        <div *ngIf="userInfo" class="space-y-4">
                            <div class="bg-blue-50 border border-blue-200 rounded-lg p-6">
                                <div class="flex items-start gap-3">
                                    <i class="pi pi-map-marker text-blue-600 text-xl mt-1"></i>
                                    <div class="flex-1">
                                        <div class="font-semibold text-gray-900 mb-2">Current Address</div>
                                        <div class="text-gray-800 space-y-1">
                                            <div class="font-medium">{{ userInfo.userName }}</div>
                                            <div>{{ userInfo.address }}</div>
                                            <div>{{ userInfo.neighborhood }}, {{ userInfo.district }}</div>
                                            <div>{{ userInfo.city }} {{ userInfo.postCode }}</div>
                                            <div class="text-gray-600">{{ userInfo.phoneNumber }}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="flex justify-center">
                                <p-button label="Update Address" icon="pi pi-pencil" severity="info" size="large" (onClick)="updateAddress()"> </p-button>
                            </div>
                        </div>

                        <div *ngIf="!userInfo" class="text-center py-8">
                            <i class="pi pi-spin pi-spinner text-2xl text-gray-400"></i>
                            <p class="text-gray-500 mt-2">Loading address information...</p>
                        </div>
                    </p-card>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-card {
                box-shadow:
                    0 4px 6px -1px rgba(0, 0, 0, 0.1),
                    0 2px 4px -1px rgba(0, 0, 0, 0.06);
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
                background: linear-gradient(45deg, #6366f1, #8b5cf6);
                border: none;
            }

            :host ::ng-deep .p-fileupload-basic .p-button:hover {
                background: linear-gradient(45deg, #5b5bf6, #7c3aed);
            }

            :host ::ng-deep .p-password input {
                width: 100%;
            }

            :host ::ng-deep .p-inputtext:focus,
            :host ::ng-deep .p-password input:focus {
                border-color: #6366f1;
                box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
            }

            :host ::ng-deep .p-button {
                font-weight: 500;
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
    ]
})
export class UpdateProfileComponent implements OnInit {
    @ViewChild('userNameModel') userNameModel!: NgModel;
    @ViewChild('emailModel') emailModel!: NgModel;
    @ViewChild('phoneNumberModel') phoneNumberModel!: NgModel;
    @ViewChild('passwordModel') passwordModel!: NgModel;

    userName: string = '';
    email: string = '';
    phoneNumber: string = '';
    password: string = '';
    profileImage: File | null = null;
    profileImageUrl: string | null = null;
    userInfo: UserInfo | null = null;
    isLoading: boolean = false;

    constructor(
        private customerService: CustomerServiceService,
        private messageService: MessageService,
        private router: Router
    ) {}

    ngOnInit() {
        this.loadUserInfo();
    }

    loadUserInfo() {
        this.customerService.getUserInfo().subscribe({
            next: (userInfo: UserInfo) => {
                this.userInfo = userInfo;
                this.userName = userInfo.userName;
                this.email = userInfo.email;
                this.phoneNumber = userInfo.phoneNumber;
                if (userInfo.profileImagePath) {
                    this.profileImageUrl = `https://localhost:7087${userInfo.profileImagePath}`;
                }
            },
            error: (err: any) => {
                console.error('Error loading user info:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load user information'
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
        this.phoneNumberModel.control.markAsTouched();
        if (this.password) {
            this.passwordModel.control.markAsTouched();
        }

        // Check validation
        const isValid = this.userNameModel.valid && this.emailModel.valid && this.phoneNumberModel.valid && (!this.password || this.passwordModel.valid);

        if (!isValid) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Validation Error',
                detail: 'Please fix all validation errors before submitting'
            });
            return;
        }

        this.isLoading = true;

        // Create FormData for multipart form data
        const formData = new FormData();
        formData.append('UserName', this.userName);
        formData.append('Email', this.email);
        formData.append('PhoneNumber', this.phoneNumber);
        if (this.password) {
            formData.append('Password', this.password);
        }
        if (this.profileImage) {
            formData.append('ProfileImage', this.profileImage);
        }

        this.customerService.updateProfile(formData).subscribe({
            next: (res: any) => {
                this.isLoading = false;
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'Profile updated successfully!'
                });
                this.password = '';

                // Reload user info to get updated data
                this.loadUserInfo();
            },
            error: (err: any) => {
                this.isLoading = false;
                console.error('Error updating profile:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: err.error?.message || 'Failed to update profile. Please try again.'
                });
            }
        });
    }

    updateAddress() {
        this.router.navigateByUrl('/update-address');
    }

    goBack() {
        this.router.navigateByUrl('/customer-dashboard');
    }
}
