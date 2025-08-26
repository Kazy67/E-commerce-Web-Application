import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { TextareaModule } from 'primeng/textarea';
import { InputGroupModule } from 'primeng/inputgroup';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SliderModule } from 'primeng/slider';
import { EmployeeService } from '../../../myservices/employee/employee.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { FileUpload, FileUploadModule } from 'primeng/fileupload';
import { ViewChild } from '@angular/core';

export interface CategoryViewDto {
    categoryId: string;
    name: string;
    description: string;
    iconPath: string;
}

export interface ProductDto {
    name: string;
    description: string;
    price: number;
    stockQuantity: number;
    categoryId: string;
}

export interface ImageDto {
    altText: string;
    productId: string;
    file: File;
}

@Component({
    selector: 'app-create-new-product',
    imports: [FloatLabelModule, TextareaModule, FormsModule, InputGroupModule, IconFieldModule, InputIconModule, InputTextModule, InputNumberModule, 
        InputGroupAddonModule, SelectModule, ButtonModule, CommonModule, SliderModule, ToastModule, FileUpload, FileUploadModule],
    template: `
        <p-toast></p-toast>
        <div class="flex flex-roww-full items-center gap-10">
            <div class="flex-1 p-6 bg-white rounded-2xl shadow-lg space-y-6">
                <h2 class="text-2xl font-bold text-center text-gray-800">Add New Product</h2>

                <div class="flex justify-center">
                    <p-select [options]="categories" [(ngModel)]="selectedCategory" optionLabel="name" placeholder="Select a category" class="w-full md:w-56">
                        <ng-template #selectedItem let-selectedOption>
                            <div class="flex items-center gap-2" *ngIf="selectedOption">
                                <img [src]="selectedOption.iconPath" alt="Category Icon" class="w-[18px] rounded-sm object-cover" />
                                <div>{{ selectedOption.name }}</div>
                            </div>
                        </ng-template>
                        <ng-template let-category #item>
                            <div class="flex items-center gap-2">
                                <img [src]="category.iconPath" alt="Category Icon" class="w-[18px] rounded-sm object-cover" />
                                <div>{{ category.name }}</div>
                            </div>
                        </ng-template>
                        <ng-template #dropdownicon>
                            <i class="pi pi-bars"></i>
                        </ng-template>
                        <ng-template #header>
                            <div class="font-medium p-3">Available Categories</div>
                        </ng-template>
                        <ng-template #footer>
                            <div class="p-3">
                                <p-button label="Add New Category" fluid severity="secondary" text size="small" icon="pi pi-plus" (onClick)="sendToCategory()" />
                            </div>
                        </ng-template>
                    </p-select>
                </div>

                <p-floatlabel>
                    <input pTextarea id="Name" type="text" class="w-full" [(ngModel)]="Name" name="Name" />
                    <label for="Name">Product Name</label>
                </p-floatlabel>

                <p-floatlabel style="margin-top: 20px;">
                    <textarea pTextarea id="Description" [autoResize]="true" rows="3" cols="30" class="w-full" [(ngModel)]="Description" name="Description"></textarea>
                    <label for="Description">Description</label>
                </p-floatlabel>
                <p-inputgroup>
                    <p-inputgroup-addon>$</p-inputgroup-addon>
                    <p-inputnumber [(ngModel)]="Price" [minFractionDigits]="2" [maxFractionDigits]="2" useGrouping="false" placeholder="Price"></p-inputnumber>
                </p-inputgroup>

                <div class="flex flex-col gap-4">
                    <div class="font-semibold text-xl">Quantity</div>
                    <input pInputText [(ngModel)]="sliderValue" type="number" />
                    <p-slider [(ngModel)]="sliderValue" />
                </div>
                <div class="flex justify-center">
                    <p-button label="Add Product" severity="success" rounded (onClick)="addProduct()" />
                </div>

                <div class="flex justify-end">
                    <p-button label="Add Product Variants" severity="info" rounded (onClick)="goToProductVariants()" />
                </div>
            </div>

            <div class="flex-1 p-6 bg-white rounded-2xl shadow-lg space-y-6">
                <h2 class="text-2xl font-bold text-center text-gray-800">Add The Images</h2>

                <p-floatlabel>
                    <input pTextarea id="productId" type="text" class="w-full" [(ngModel)]="productId" name="ProductId" />
                    <label for="Name">Enter Product Id</label>
                </p-floatlabel>

                <div class="font-semibold text-xl mb-4">Multiple Images</div>
                    <p-fileupload #fileUploader name="productImages"  [multiple]="true" accept="image/*" maxFileSize="1000000" mode="advanced" (onSelect)="onFilesSelected($event)">
                        <ng-template #empty>
                            <div>Drag and drop files to here to upload.</div>
                        </ng-template>
                        <ng-template #content>
                            <ul *ngIf="uploadedFiles.length">
                                <li *ngFor="let file of uploadedFiles; let i = index" class="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        name="primaryImage"
                                        [value]="i"
                                        [(ngModel)]="primaryImageIndex"
                                        class="accent-blue-500"
                                    />
                                    <span>{{ file.name }} - {{ file.size }} bytes</span>
                                    <span *ngIf="primaryImageIndex === i" class="text-green-600 font-semibold ml-2">(Primary)</span>
                                </li>
                            </ul>
                        </ng-template>
                    </p-fileupload>
               
                <div class="flex justify-center">
                    <p-button label="Add Product Images" severity="success" rounded (onClick)="addImages()" />
                </div>
            </div>

        </div>
    `,
    styles: ``
})
export class CreateNewProductComponent implements OnInit {
    constructor(
        private router: Router,
        private employeeService: EmployeeService,
        private messageService: MessageService
    ) {}
    Name: string = '';
    Description: string = '';
    Price: number = 0;
    sliderValue: number = 0;

    categories: CategoryViewDto[] = [];

    selectedCategory: CategoryViewDto | undefined;
    categoryId: string = '';

    productId: string = '';
    uploadedFiles: File[] = [];

    primaryImageIndex: number | null = null;

    @ViewChild('fileUploader') fileUploader!: FileUpload;

    ngOnInit() {
        this.employeeService.getAllCategories().subscribe({
            next: (res: CategoryViewDto[]) => {
                this.categories = res.map((c) => ({
                    ...c,
                    iconPath: `https://localhost:7087${c.iconPath}`
                }));
                console.log('Categories', res);
            },
            error: (err: any) => {
                console.log('Error in fetching categories:', err);
            }
        });
    }
    sendToCategory() {
        this.router.navigateByUrl('/add-new-category');
    }

    addProduct() {
        if (!this.Name || !this.Description || !this.selectedCategory) {
            this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Please fill up all the fields properly!' });
            return;
        }
        this.categoryId = this.selectedCategory.categoryId;
        const product: ProductDto = {
            name: this.Name,
            description: this.Description,
            price: this.Price,
            stockQuantity: this.sliderValue,
            categoryId: this.categoryId
        };

        this.employeeService.addNewProduct(product).subscribe({
            next: (res) => {
                console.log('Response:', res);
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Product added successfully!' });
                this.Name = '';
                this.Description = '';
                this.Price = 0;
                this.sliderValue = 0;
                this.selectedCategory = undefined;
                this.productId = res.id;
            },
            error: (err) => {
                console.log('Error:', err);
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to add new product! Try again.' });
            }
        });
    }

    onFilesSelected(event: any){
        for (let file of event.files){
            this.uploadedFiles.push(file);
        }
    }

    addImages(){
        if (!this.productId || this.uploadedFiles.length === 0){
            this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Please fill up all the fields properly!' });
            return;
        }
        if (this.primaryImageIndex === null) {
            this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Please select a primary image!' });
            return;
        }

        const formData: FormData = new FormData();

        this.uploadedFiles.forEach((file, index) => {
            formData.append(`[${index}].AltText`, file.name);
            formData.append(`[${index}].ProductId`, this.productId);
            formData.append(`[${index}].File`, file);
            // Mark primary image
            formData.append(`[${index}].IsPrimary`, (index === this.primaryImageIndex).toString());
        });

        this.employeeService.addNewImages(formData).subscribe({
            next: (res) => {
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Product images added successfully!' });
                this.uploadedFiles = [];
                this.primaryImageIndex = null;
                if (this.fileUploader) this.fileUploader.clear();
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to add product images! Try again.' });
            }
        });
    }

    goToProductVariants() {
        this.router.navigate(['/add-product-variants'], { queryParams: { productId: this.productId } });
    }
}
