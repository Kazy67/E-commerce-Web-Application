import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerServiceService } from '../../myservices/customer/customer-service.service';
import { Router } from '@angular/router';

export interface CategoryView {
    categoryId: string;
    name: string;
    description: string;
    imagePath: string;
    iconPath: string;
}

@Component({
    selector: 'app-customer-dashboard',
    imports: [CommonModule, FormsModule],
    template: `
        <div class="max-w-7xl mx-auto px-4 py-4">
            <h2 class="text-2xl font-bold text-gray-800 mb-8  text-center">Categories</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                <div *ngFor="let category of categories" class="bg-white rounded-xl shadow hover:shadow-lg transition p-4 flex flex-col items-center">
                    <img [src]="category.imagePath" [alt]="category.name" class="w-full h-40 object-cover rounded-md mb-4" />
                    <div class="flex items-center gap-2 mb-2">
                        <img *ngIf="category.iconPath" [src]="category.iconPath" alt="icon" class="w-6 h-6" />
                        <span class="text-lg font-semibold text-gray-900">{{ category.name }}</span>
                    </div>
                    <p class="text-gray-500 text-sm mb-4 text-center">{{ category.description }}</p>
                    <button class="mt-auto bg-yellow-500 hover:bg-yellow-600 text-white font-medium px-4 py-2 rounded transition" (click)="goToCategoryProducts(category.categoryId)">Shop now</button>
                </div>
            </div>
        </div>
    `,
    styles: []
})
export class CustomerDashboard implements OnInit {
    categories: CategoryView[] = [];

    constructor(private customerService: CustomerServiceService, private router: Router) {}

    ngOnInit() {
        this.loadCategories();
    }

    loadCategories() {
        this.customerService.getAllCategories().subscribe({
            next: (res: CategoryView[]) => {
                this.categories = res.map((c) => ({
                    ...c,
                    imagePath: `https://localhost:7087${c.imagePath}`,
                    iconPath: `https://localhost:7087${c.iconPath}`
                }));
                this.customerService.setCategoryItems(this.categories.map(c => ({ name: c.name, categoryId: c.categoryId })));
            },
            error: (err: any) => {
                console.log('Error fetching categories:', err);
            }
        });
    }

    goToCategoryProducts(chosenCategoryId: string) {
       this.router.navigate(['/list-products'], {queryParams: {categoryId: chosenCategoryId, searchText: ''}});
    }
}
