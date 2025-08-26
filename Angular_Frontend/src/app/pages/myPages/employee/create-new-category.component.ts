import { Component } from '@angular/core';
import { FloatLabelModule } from 'primeng/floatlabel';
import { TextareaModule } from 'primeng/textarea';
import { FileUpload, FileUploadModule } from 'primeng/fileupload';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { EmployeeService } from '../../../myservices/employee/employee.service';
import { ToastModule } from 'primeng/toast';
import { FormsModule } from '@angular/forms';
import { ViewChild } from '@angular/core';
@Component({
    selector: 'app-create-new-category',
    imports: [FloatLabelModule, TextareaModule, FileUploadModule, CommonModule, ButtonModule, ToastModule, FormsModule],
    template: `
        <p-toast></p-toast>
        <div class="max-w-xl mx-auto p-6 bg-white rounded-2xl shadow-lg space-y-6">
            <h2 class="text-2xl font-bold text-center text-gray-800">Add New Category</h2>

            <p-floatlabel>
                <input pTextarea id="Name" type="text" class="w-full" [(ngModel)]="Name" name="Name" />
                <label for="Name">Category Name</label>
            </p-floatlabel>

            <p-floatlabel style="margin-top: 20px;">
                <textarea pTextarea id="Description" [autoResize]="true" rows="3" cols="30" class="w-full" [(ngModel)]="Description" name="Description"></textarea>
                <label for="Description">Description</label>
            </p-floatlabel>

            <div>
                <label class="block mb-2 font-medium text-gray-700">Category Image</label>
                <p-fileupload #fileUploader name="categoryImage" mode="advanced" [multiple]="false" accept="image/*" maxFileSize="1000000" customUpload="true" (onSelect)="onFileSelected($event)">
                    <ng-template #empty>
                        <div class="text-gray-500">Drag and drop image here or browse to upload</div>
                    </ng-template>
                </p-fileupload>
            </div>

            <div>
                <label class="block mb-2 font-medium text-gray-700">Category Icon</label>
                <p-fileupload #iconUploader name="categoryIcon" mode="advanced" [multiple]="false" accept="image/*" maxFileSize="1000000" customUpload="true" (onSelect)="onIconFileSelected($event)">
                    <ng-template #empty>
                        <div class="text-gray-500">Drag and drop image here or browse to upload</div>
                    </ng-template>
                </p-fileupload>
            </div>

            <div *ngIf="uploadedFiles.length > 0" class="mt-4">
                <p class="text-sm text-green-600 font-medium">Uploaded Images:</p>
                <ul class="list-disc pl-6 text-sm text-gray-700">
                    <li *ngFor="let file of uploadedFiles">{{ file.name }} ({{ file.size }} bytes)</li>
                </ul>
            </div>
            <div class="flex justify-center">
                <p-button label="Add Category" severity="success" rounded (onClick)="addCategory()" />
            </div>
        </div>
    `,
    styles: ``
})
export class CreateNewCategoryComponent {
    constructor(
        private messageService: MessageService,
        private employeeService: EmployeeService
    ) {}
    @ViewChild('fileUploader') fileUploader!: FileUpload;
    @ViewChild('iconUploader') iconUploader!: FileUpload;
    uploadedFiles: any[] = [];

    Name: string = '';
    Description: string = '';
    selectedFile: File | null = null;
    iconFile: File | null = null;

    onFileSelected(event: any) {
        this.selectedFile = event.currentFiles[0];
        this.uploadedFiles[0] = this.selectedFile;
    }
    onIconFileSelected(event: any) {
        this.iconFile = event.currentFiles[0];
        this.uploadedFiles[1] = this.iconFile;
    }

    addCategory() {
        if (!this.Name || !this.Description || !this.selectedFile || !this.iconFile) {
            this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Please fill up all the fields properly!' });
            return;
        }
        const formData = new FormData();
        formData.append('Name', this.Name);
        formData.append('Description', this.Description);
        formData.append('File', this.selectedFile);
        formData.append('IconFile', this.iconFile);

        this.employeeService.addNewCategory(formData).subscribe({
            next: (res: any) => {
                console.log('Response:', res);
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'New Category added successfully' });
                this.Name = '';
                this.Description = '';
                this.selectedFile = null;
                this.iconFile = null;
                this.uploadedFiles = [];

                if (this.fileUploader) this.fileUploader.clear();
                if (this.iconUploader) this.iconUploader.clear();
            },
            error: (err: any) => {
                console.log('Error:', err);
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to upload the category. Try again later.' });
            }
        });
    }
}
