import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { HttpClient } from '@angular/common/http';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { CustomerServiceService } from '../../../myservices/customer/customer-service.service';
import { UserInfo } from '../../../layout/component/app.topbar';
import { UpdateInfoServiceService } from '../../../shared/update-info-service.service';

export interface UpdateAddressRequest {
    city: string;
    district: string;
    neighborhood: string;
    postCode: string;
    address: string;
}

@Component({
    selector: 'app-update-address',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, ButtonModule, InputTextModule, SelectModule, TextareaModule, ToastModule, CardModule, DividerModule],
    template: `
        <p-toast></p-toast>
        <div class="min-h-screen bg-gray-50 py-8">
            <div class="max-w-2xl mx-auto px-4">
                <div class="mb-6">
                    <h1 class="text-2xl font-bold text-gray-900 mb-2">Update Your Address</h1>
                </div>

                <!-- Current Address Display -->
                <p-card class="mb-6">
                    <ng-template pTemplate="header">
                        <div class="p-4 border-b">
                            <h3 class="text-lg font-semibold text-gray-900 mb-0">Current Address</h3>
                        </div>
                    </ng-template>
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div class="flex items-start gap-3">
                            <i class="pi pi-map-marker text-blue-600 text-lg mt-1"></i>
                            <div class="flex-1">
                                <div class="text-sm text-gray-600 mb-1">Current delivery address</div>
                                <div class="font-semibold text-gray-900 mb-2">{{ userInfo?.userName }}</div>
                                <div class="text-sm text-gray-800 leading-relaxed">
                                    <div>Address: {{ userInfo?.address }}</div>
                                    <div>Neighborhood: {{ userInfo?.neighborhood }}</div>
                                    <div>District: {{ userInfo?.district }}</div>
                                    <div>City: {{ userInfo?.city }} {{ userInfo?.postCode }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </p-card>

                <!-- Update Form -->
                <p-card>
                    <ng-template pTemplate="header">
                        <div class="p-4 border-b">
                            <h3 class="text-lg font-semibold text-gray-900 mb-0">Enter New Address</h3>
                        </div>
                    </ng-template>

                    <div class="space-y-6">
                        <!-- City Selection -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2"> City <span class="text-red-500">*</span> </label>
                            <p-select class="w-full" [(ngModel)]="city" [options]="cities" optionLabel="name" placeholder="Select your city" name="city" required #cityModel="ngModel" (onChange)="onCityChange()" [filter]="true"></p-select>
                            <div *ngIf="cityModel.invalid && cityModel.touched" class="text-red-500 text-sm mt-1">City is required</div>
                        </div>

                        <!-- District Selection -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2"> District <span class="text-red-500">*</span> </label>
                            <p-select
                                class="w-full"
                                [(ngModel)]="selectedDistrict"
                                [options]="districts"
                                optionLabel="name"
                                [disabled]="!city"
                                placeholder="Select your district"
                                name="district"
                                required
                                #districtModel="ngModel"
                                (onChange)="onDistrictChange()"
                                [filter]="true"
                                [ngStyle]="{ 'background-color': !city ? '#f3f4f6' : '' }"
                                [ngClass]="{ 'opacity-50': !city }"
                            >
                                <ng-template let-option pTemplate="item">
                                    {{ option.name }}
                                </ng-template>
                            </p-select>
                            <div *ngIf="districtModel.invalid && districtModel.touched" class="text-red-500 text-sm mt-1">District is required</div>
                        </div>

                        <!-- Neighborhood Selection -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2"> Neighborhood <span class="text-red-500">*</span> </label>
                            <p-select
                                class="w-full"
                                [(ngModel)]="selectedMahalle"
                                [options]="mahalles"
                                optionLabel="name"
                                [disabled]="!selectedDistrict"
                                placeholder="Select your neighborhood"
                                name="mahalle"
                                required
                                #mahalleModel="ngModel"
                                (onChange)="onMahalleChange()"
                                [filter]="true"
                                [ngStyle]="{ 'background-color': !selectedDistrict ? '#f3f4f6' : '' }"
                                [ngClass]="{ 'opacity-50': !selectedDistrict }"
                            >
                                <ng-template let-option pTemplate="item">
                                    {{ option.name }}
                                </ng-template>
                            </p-select>
                            <div *ngIf="mahalleModel.invalid && mahalleModel.touched" class="text-red-500 text-sm mt-1">Neighborhood is required</div>
                        </div>

                        <!-- Post Code Display -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2"> Post Code </label>
                            <input pInputText class="w-full" [value]="selectedPostCode" disabled placeholder="Post code will appear automatically" style="background-color: #f9fafb;" />
                        </div>

                        <p-divider></p-divider>

                        <!-- Address Details -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2"> Detailed Address <span class="text-red-500">*</span> </label>
                            <textarea pTextarea rows="4" class="w-full" [(ngModel)]="address" name="address" required #addressModel="ngModel" placeholder="Enter your detailed address (Building name, floor, apartment number, etc.)"></textarea>
                            <div *ngIf="addressModel.invalid && addressModel.touched" class="text-red-500 text-sm mt-1">Detailed address is required</div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="flex gap-4 pt-4">
                            <p-button label="Update Address" icon="pi pi-check" styleClass="flex-1" severity="success" (onClick)="updateAddress()"></p-button>
                            <p-button label="Cancel" icon="pi pi-times" styleClass="flex-1" severity="secondary" (onClick)="goBack()"></p-button>
                        </div>
                    </div>
                </p-card>
            </div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-card-body {
                padding: 1.5rem;
            }

            :host ::ng-deep .p-select {
                width: 100%;
            }

            :host ::ng-deep .p-button {
                height: 2.5rem;
            }

            .space-y-6 > :not([hidden]) ~ :not([hidden]) {
                margin-top: 1.5rem;
            }
        `
    ]
})
export class UpdateAddressComponent implements OnInit {
    @ViewChild('cityModel') cityModel!: NgModel;
    @ViewChild('districtModel') districtModel!: NgModel;
    @ViewChild('mahalleModel') mahalleModel!: NgModel;
    @ViewChild('addressModel') addressModel!: NgModel;

    userInfo: UserInfo | null = null;

    cities: any[] = [];
    city: any = null;

    districts: any[] = [];
    selectedDistrict: any = null;

    mahalles: any[] = [];
    selectedMahalle: any = null;

    selectedPostCode: string = '';
    address: string = '';

    constructor(
        private http: HttpClient,
        private messageService: MessageService,
        private router: Router,
        private customerService: CustomerServiceService,
        private updateInfoService: UpdateInfoServiceService
    ) {}

    ngOnInit() {
        this.loadCities();
        this.customerService.getUserInfo().subscribe({
            next: (res: UserInfo) => {
                this.userInfo = res;
            },
            error: (err) => {
                console.log('Error fetching user info:', err);
            }
        });
    }

    loadCities() {
        this.http.get<any[]>('assets/static/all-addresses.json').subscribe({
            next: (data) => {
                this.cities = data;
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to load cities data'
                });
                console.error('Failed to load cities:', err);
            }
        });
    }

    onCityChange() {
        this.selectedDistrict = null;
        this.districts = this.city?.districts || [];
        this.selectedMahalle = null;
        this.mahalles = [];
        this.selectedPostCode = '';
    }

    onDistrictChange() {
        this.selectedMahalle = null;
        this.mahalles = this.selectedDistrict?.mahalles || [];
        this.selectedPostCode = '';
    }

    onMahalleChange() {
        this.selectedPostCode = this.selectedMahalle?.postCode || '';
    }

    updateAddress() {
        this.cityModel.control.markAsTouched();
        this.districtModel.control.markAsTouched();
        this.mahalleModel.control.markAsTouched();
        this.addressModel.control.markAsTouched();

        const isValid = this.cityModel.valid && this.districtModel.valid && this.mahalleModel.valid && this.addressModel.valid;

        if (!isValid) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Validation Error',
                detail: 'Please fill all required fields correctly'
            });
            return;
        }

        const updateRequest: UpdateAddressRequest = {
            city: this.city?.name,
            district: this.selectedDistrict?.name,
            neighborhood: this.selectedMahalle?.name,
            postCode: this.selectedPostCode,
            address: this.address
        };

        this.customerService.updateCustomerAddress(updateRequest).subscribe({
            next: (res: { message: string }) => {
                console.log(res.message);
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'Address updated successfully!'
                });
                this.ngOnInit();
                this.updateInfoService.notifyAddressUpdate();
            },
            error: (err) => {
                console.error('Error updating address:', err);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to update address'
                });
            }
        });
    }

    goBack() {
        this.router.navigate(['/customer-dashboard']);
    }
}
