import { Component, OnInit, ViewChild } from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';
import { FormsModule } from '@angular/forms';
import { TextareaModule } from 'primeng/textarea';
import { ColorPickerModule } from 'primeng/colorpicker';
import { FileUpload, FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { InputNumberModule } from 'primeng/inputnumber';
import { EmployeeService } from '../../../myservices/employee/employee.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ActivatedRoute, Router } from '@angular/router';



@Component({
    selector: 'app-add-product-variants',
    imports: [InputTextModule, FloatLabelModule, FormsModule, TextareaModule, ColorPickerModule, FileUpload, FileUploadModule, ButtonModule, CommonModule, InputNumberModule, ToastModule],
    template: `
    <p-toast></p-toast>
        <div class="max-w-xl mx-auto p-6 bg-white rounded-2xl shadow-lg space-y-6">
            <h2 class="text-2xl font-bold text-center text-gray-800">Add The Variant of The Product</h2>
            <div class="flex flex-row items-center gap-4">
                <input pInputText type="text" placeholder="Product Name" [(ngModel)]="productName" [disabled]="true" />
                <input pInputText type="text" placeholder='Total Quantity: ' [(ngModel)]="productQuantity" [disabled]="true" />
            </div>
            <p-floatlabel>
                <input pTextarea id="productId" type="text" class="w-full" [(ngModel)]="productId" productId="productId" />
                <label for="productId">Enter ProductId</label>
            </p-floatlabel>
            <div class="flex justify-end">
                <p-button class="" label="Find Product" severity="help" text (onClick)="findProduct()" />
            </div>
            <div class="flex flex-col gap-2 w-1/2">
                <div class="font-semibold text-xl">Choose The Color</div>
                <p-colorpicker [style]="{ width: '2rem' }" [(ngModel)]="colorValue" />
            </div>
            <p-floatlabel>
                <input pTextarea id="size" type="text" class="w-full" [(ngModel)]="size" size="size" />
                <label for="size">Enter The Size</label>
            </p-floatlabel>

            <div class="font-semibold text-xl">Input quantity of the variant</div>
            <p-inputnumber class="w-full" [(ngModel)]="inputNumberValue" showButtons mode="decimal"></p-inputnumber>

            <div>
                <label class="block mb-2 font-medium text-gray-700">Image of the variant</label>
                <p-fileupload #variantUploader name="variantUploader" mode="advanced" [multiple]="false" accept="image/*" maxFileSize="1000000" customUpload="true" (onSelect)="onFileSelected($event)">
                    <ng-template #empty>
                        <div class="text-gray-500">Drag and drop image here or browse to upload</div>
                    </ng-template>
                </p-fileupload>
            </div>
            <div class="flex justify-center gap-3">
                <p-button label="Add the variant" severity="info" (onClick)="addVariant()" />
            </div>

            <div *ngIf="variants.length > 0" class="mt-6">
                <h3 class="text-lg font-semibold mb-2">Uploaded Variants</h3>
                <div *ngFor="let variant of variants" class="flex items-center gap-8 border-b py-2">
                    <div class="font-medium">
                        Product Name: <span class="text-gray-700">{{ variant.productName }}</span>
                    </div>
                    <div>
                        Size: <span class="text-gray-700">{{ variant.size }}</span>
                    </div>
                    <div>
                        Quantity: <span class="text-gray-700">{{ variant.quantity }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <span>Color:</span>
                        <span class="inline-block w-5 h-5 rounded-full border" [style.background]="variant.colorValue"></span>
                        <span class="text-gray-700">{{ variant.colorValue }}</span>
                    </div>
                </div>
            </div>
        </div>
    `,
    styles: ``
})
export class AddProductVariantsComponent implements OnInit {

    constructor(
        private employeeService: EmployeeService,
        private messageService: MessageService,
        private route: ActivatedRoute
    ) {}

    productId: string = '';
    productName: string = '';
    productQuantity: string = '';
    colorValue: string = '#0000ff';
    size: string = '';
    imageFile: File | null = null;
    inputNumberValue: number = 0;
    quantityLabel: string = 'Total Quantity: ';

    @ViewChild ('variantUploader') variantUploader!: FileUpload;

    variants: any[] = [];

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            if (params['productId']) {
                this.productId = params['productId'];
                this.findProduct();
            }
        });
    }

    onFileSelected(event: any) {
        this.imageFile = event.currentFiles[0];
    }

    addVariant() {
        if (!this.productId || !this.size || this.inputNumberValue <= 0 || !this.imageFile) {
            this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Please fill all fields correctly!' });
            return;
        }

        const formData = new FormData();
        formData.append('Color', this.colorValue);
        formData.append('Size', this.size);
        formData.append('StockQuantity', this.inputNumberValue.toString());
        formData.append('File', this.imageFile);
        formData.append('ProductId', this.productId);

        this.employeeService.addProductVariant(formData).subscribe({
            next: (res: {message: string}) => {
                this.messageService.add({ severity: 'success', summary: 'Success', detail: res.message });
                if (this.variantUploader) this.variantUploader.clear(); 
                this.colorValue = '#0000ff';
                this.size = '';
                this.inputNumberValue = 0;
            },
            error: (err) => {
                console.error('Error adding product variant:', err);
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to add product variant' });
            }
        });

        this.variants.push({
            productName: this.productName,
            size: this.size,
            quantity: this.inputNumberValue,
            colorValue: this.colorValue
        });
    }

    findProduct() {
        if (!this.productId) {
            this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Please first enter the product id!' });
            return;
        }
        this.employeeService.findProductById(this.productId).subscribe({
            next: (res: any) => {
                this.productName = res.name;
                this.productQuantity = this.quantityLabel + res.stockQuantity.toString();
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Product found successfully' });
            },
            error: (err) => {
                console.error('Error finding product:', err);
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to find product' });
            }
        });
    }
}
