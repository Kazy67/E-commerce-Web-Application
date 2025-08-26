import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { FormsModule } from '@angular/forms';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { ProgressBarModule } from 'primeng/progressbar';
import { debounceTime, Subscription } from 'rxjs';
import { LayoutService } from '../../../layout/service/layout.service';
import { EmployeeService } from '../../../myservices/employee/employee.service';

export interface SalesStatistics {
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
    totalProducts: number;
    activeCustomers: number;
    pendingOrders: number;
}

export interface MonthlyRevenue {
    month: string;
    totalRevenue: number;
}

export interface TopProduct {
    name: string;
    category: string;
    unitsSold: number;
    revenue: number;
}

export interface OrderStatus {
    status: string;
    count: number;
}

export interface CategoryPerformance {
    categoryName: string;
    revenue: number;
    productCount: number;
    averageRating: number;
}

@Component({
    selector: 'app-statistics',
    standalone: true,
    imports: [CommonModule, ChartModule, CardModule, ButtonModule, DropdownModule, CalendarModule, FormsModule, TagModule, TableModule, ProgressBarModule],
    template: `
        <div class="layout-content">
            <!-- Header Section -->
            <div class="card mb-6">
                <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <div class="flex">
                            <img src="assets/images/sales.png" class="w-8 h-8 mr-2">
                            <h1 class="text-3xl font-bold text-gray-900 mb-2 mt-0 ml-1"> Sales Analytics Dashboard</h1>
                        </div>
                        <p class="text-gray-600 ml-10">Comprehensive overview of Arca Siparis Statistics</p>
                    </div>

                    <div class="flex flex-col sm:flex-row gap-3">
                       

                        <p-button label="Refresh" icon="pi pi-refresh" severity="secondary" (onClick)="refreshData()"> </p-button>
                    </div>
                </div>
            </div>

            <!-- KPI Cards Row -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
                <!-- Total Revenue -->
                <div class="card bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                    <div class="flex items-center justify-between">
                        <div>
                            <div class="text-sky-500 text-sm mb-1">Total Revenue</div>
                            <div class="text-2xl font-bold">{{ formatCurrency(salesStats.totalRevenue) }}</div>
                            <div class="flex m-0 text-sky-500 text-xs mt-1">
                                <i [class]="getRevenueChange() > 0 ? 'pi pi-arrow-up mr-1' : 'pi pi-arrow-down mr-1'"></i>
                                {{ getRevenueChange() > 0 ? '+' : '' }}{{ getRevenueChange() | number: '1.2-2' }}% vs last month
                            </div>
                        </div>
                        <i class="pi pi-dollar text-3xl text-sky-500"></i>
                    </div>
                </div>

                <!-- Total Orders -->
                <div class="card bg-gradient-to-r from-green-500 to-green-600 text-white">
                    <div class="flex items-center justify-between">
                        <div>
                            <div class="text-emerald-500 text-sm mb-1">Total Orders</div>
                            <div class="text-2xl font-bold">{{ salesStats.totalOrders | number }}</div>
                            <div class="flex m-0 text-emerald-500 text-xs mt-1">
                                <i [class]="getOrderChange() > 0 ? 'pi pi-arrow-up mr-1' : 'pi pi-arrow-down mr-1'"></i>
                                {{ getOrderChange() > 0 ? '+' : '' }}{{ getOrderChange() | number: '1.2-2' }}% vs last month
                            </div>
                        </div>
                        <i class="pi pi-shopping-cart text-3xl text-emerald-500"></i>
                    </div>
                </div>

                <!-- Average Order Value -->
                <div class="card bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                    <div class="flex items-center justify-between">
                        <div>
                            <div class="text-purple-500 text-sm mb-1">Avg Order Value</div>
                            <div class="text-2xl font-bold">{{ formatCurrency(salesStats.averageOrderValue) }}</div>
                            <div class="text-purple-500 text-xs mt-1">
                                {{ getAvgOrderValue() | number: '1.2-2' }}$ this month
                            </div>
                        </div>
                        <i class="pi pi-chart-line text-3xl text-purple-500"></i>
                    </div>
                </div>

                <!-- Total Products -->
                <div class="card bg-gradient-to-r from-orange-500 to-orange-600 text-white">
                    <div class="flex items-center justify-between">
                        <div>
                            <div class="text-orange-500 text-sm mb-1">Total Products</div>
                            <div class="text-2xl font-bold">{{ salesStats.totalProducts | number }}</div>
                            <div class="text-orange-500 text-xs mt-1">Total Various Products: {{ getTotalProducts() | number }}</div>
                        </div>
                        <i class="pi pi-box text-3xl text-orange-500"></i>
                    </div>
                </div>

                <!-- Active Customers -->
                <div class="card bg-gradient-to-r from-teal-500 to-teal-600 text-white">
                    <div class="flex items-center justify-between">
                        <div>
                            <div class="text-teal-500 text-sm mb-1">Active Customers</div>
                            <div class="text-2xl font-bold">{{ salesStats.activeCustomers | number }}</div>
                            <div class="text-teal-500 text-xs mt-1">Total Customers: {{ getCustomersCount() | number }}</div>
                        </div>
                        <i class="pi pi-users text-3xl text-teal-500"></i>
                    </div>
                </div>

                <!-- Pending Orders -->
                <div class="card bg-gradient-to-r from-red-500 to-red-600 text-white">
                    <div class="flex items-center justify-between">
                        <div>
                            <div class="text-pink-500 text-sm mb-1">Processing Orders</div>
                            <div class="text-2xl font-bold">{{ salesStats.pendingOrders | number }}</div>
                            <div class="text-pink-500 text-xs mt-1"><i class="pi pi-clock mr-1"></i>Requires attention</div>
                        </div>
                        <i class="pi pi-exclamation-triangle text-3xl text-pink-500"></i>
                    </div>
                </div>
            </div>

            <!-- Charts Row 1 -->
            <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
                <!-- Revenue Trend Chart -->
                <div class="card">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold text-gray-800">📈 Revenue Trend</h3>
                        <p-button icon="pi pi-download" severity="secondary" size="small" [text]="true"></p-button>
                    </div>
                    <p-chart type="line" [data]="revenueChartData" [options]="revenueChartOptions" height="300px"></p-chart>
                </div>

                <!-- Order Status Distribution -->
                <div class="card">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold text-gray-800">📦 Order Status Distribution</h3>
                        <p-button icon="pi pi-download" severity="secondary" size="small" [text]="true"></p-button>
                    </div>
                    <p-chart type="doughnut" [data]="orderStatusChartData" [options]="doughnutChartOptions" height="300px"></p-chart>
                </div>
            </div>

            <!-- Charts Row 2 -->
            <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
                <!-- Category Performance -->
                <div class="card">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold text-gray-800">🏷️ Category Performance</h3>
                        <p-button icon="pi pi-download" severity="secondary" size="small" [text]="true"></p-button>
                    </div>
                    <p-chart type="bar" [data]="categoryChartData" [options]="barChartOptions" height="300px"></p-chart>
                </div>

                <div class="card">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold text-gray-800">🏆 Top Selling Products</h3>
                        <p-button label="View All" severity="secondary" size="small" [text]="true"></p-button>
                    </div>

                    <p-table [value]="topProducts" [paginator]="false" [rows]="5">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Units Sold</th>
                                <th>Revenue</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-product let-i="rowIndex">
                            <tr>
                                <td>
                                    <div class="flex items-center gap-3">
                                        <div class="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                            {{ i + 1 }}
                                        </div>
                                        <div>
                                            <div class="font-medium">{{ product.name }}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <p-tag [value]="product.category" severity="info"></p-tag>
                                </td>
                                <td>
                                    <span class="font-medium">{{ product.unitsSold | number }}</span>
                                </td>
                                <td>
                                    <span class="font-bold text-green-600">{{ formatCurrency(product.revenue) }}</span>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>

            <!-- ✅ Category Analytics - Full Width with Two Columns -->
            <div class="card mb-6">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-xl font-semibold text-gray-800">📊 Category Analytics</h3>
                    <p-button label="View Details" severity="secondary" size="small" [text]="true"></p-button>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <!-- Left Column -->
                    <div class="space-y-4">
                        <div *ngFor="let category of getLeftColumnCategories()" class="border border-gray-200 rounded-lg p-4">
                            <div class="flex items-center justify-between mb-2">
                                <span class="font-medium text-gray-800">{{ category.categoryName }}</span>
                                <span class="text-sm font-bold text-green-600">{{ formatCurrency(category.revenue) }}</span>
                            </div>

                            <div class="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                                <div>
                                    <img src="assets/images/product.png" class="w-5 h-5 inline-block mr-1">
                                    {{ category.productCount }} Products
                                </div>
                               <div class="flex items-center">
                                    <img src="assets/images/star.png" class="w-5 h-5 inline-block mr-1">
                                    <div class="mt-1">{{ category.averageRating | number: '1.0-2' }} / 5.0</div>
                                </div>
                            </div>

                            <p-progressBar [value]="(category.revenue / getMaxCategoryRevenue()) * 100" [showValue]="false" styleClass="h-2"> </p-progressBar>
                        </div>
                    </div>

                    <!-- Right Column -->
                    <div class="space-y-4">
                        <div *ngFor="let category of getRightColumnCategories()" class="border border-gray-200 rounded-lg p-4">
                            <div class="flex items-center justify-between mb-2">
                                <span class="font-medium text-gray-800">{{ category.categoryName }}</span>
                                <span class="text-sm font-bold text-green-600">{{ formatCurrency(category.revenue) }}</span>
                            </div>

                            <div class="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                                <div>
                                    <img src="assets/images/product.png" class="w-5 h-5 inline-block mr-1">
                                    {{ category.productCount }} Products
                                </div>
                                <div class="flex items-center">
                                    <img src="assets/images/star.png" class="w-5 h-5 inline-block mr-1">
                                    <div class="mt-1">{{ category.averageRating | number: '1.0-2' }} / 5.0</div>
                                </div>
                            </div>

                            <p-progressBar [value]="(category.revenue / getMaxCategoryRevenue()) * 100" [showValue]="false" styleClass="h-2"> </p-progressBar>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            .layout-content {
                padding: 1.5rem;
                background-color: #f8fafc;
                min-height: 100vh;
            }

            .card {
                background: white;
                border-radius: 12px;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
                padding: 1.5rem;
                border: 1px solid #e2e8f0;
            }

            .card:hover {
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                transition: box-shadow 0.3s ease;
            }

             .grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-6 .card {
            height: 120px; 
        }

            /* Custom responsive adjustments */
            @media (max-width: 768px) {
                .layout-content {
                    padding: 1rem;
                }

                .card {
                    padding: 1rem;
                }
            }

            /* Chart container styles */
            :host ::ng-deep .p-chart {
                position: relative;
            }

            /* Progress bar customization */
            :host ::ng-deep .p-progressbar {
                border-radius: 6px;
                background-color: #e2e8f0;
            }

            :host ::ng-deep .p-progressbar .p-progressbar-value {
                border-radius: 6px;
                background: linear-gradient(90deg, #3b82f6, #1d4ed8);
            }
        `
    ]
})
export class StatisticsComponent implements OnInit, OnDestroy {
    monthlyRevenue: MonthlyRevenue[] = [];
    orderStatusDistribution: OrderStatus[] = [];
    categoryPerformance: CategoryPerformance[] = [];
    topProducts: TopProduct[] = [];
    private orderChangeValue: number = 0;
    private avgOrderValue: number = 0;
    private totalProducts: number = 0;
    private customersCount: number = 0;

    // Data properties
    salesStats: SalesStatistics = {
        totalRevenue: 245750.5,
        totalOrders: 1247,
        averageOrderValue: 197.15,
        totalProducts: 89,
        activeCustomers: 456,
        pendingOrders: 23
    };

    // Chart data
    revenueChartData: any;
    orderStatusChartData: any;
    categoryChartData: any;
    monthlyComparisonData: any;

    // Chart options
    revenueChartOptions: any;
    doughnutChartOptions: any;
    barChartOptions: any;

    // Filter options
    periodOptions = [
        { label: 'Last 7 Days', value: '7days' },
        { label: 'Last 30 Days', value: '30days' },
        { label: 'Last 3 Months', value: '3months' },
        { label: 'Last Year', value: '1year' }
    ];

    selectedPeriod = '30days';
    dateRange: Date[] = [];

    // Layout service subscription
    subscription: Subscription;

    constructor(
        private layoutService: LayoutService,
        private employeeService: EmployeeService
    ) {
        this.subscription = this.layoutService.configUpdate$.pipe(debounceTime(25)).subscribe(() => {
            this.initCharts();
        });
    }

    ngOnInit() {
        this.loadMonthlyRevenue();
        this.loadOrderStatusDistribution();
        this.loadCategoryPerformance();
        this.loadTopProducts();
        this.loadOrderChange();
        this.loadAvgOrderValue();
        this.loadTotalProducts();
        this.loadCustomersCount();
    }

    refreshData() {
        this.ngOnInit();
    }

    ngOnDestroy() {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
    }

    loadMonthlyRevenue() {
        this.employeeService.getMounthlyRevenue().subscribe((data) => {
            this.monthlyRevenue = data.map((item) => ({
                ...item,
                month: this.getMonthName(parseInt(item.month))
            }));

            console.log('Monthly Revenue Data:', this.monthlyRevenue);

            this.initCharts();
        });
    }

    loadOrderStatusDistribution() {
        this.employeeService.getOrderStatusDistribution().subscribe((data) => {
            this.orderStatusDistribution = data;
            this.initCharts();
        });
    }

    loadCategoryPerformance() {
        this.employeeService.getCategoryPerformance().subscribe((data) => {
            this.categoryPerformance = data;
            console.log('Category Performance Data:', this.categoryPerformance);
            this.initCharts();
        });
    }

    loadTopProducts() {
        this.employeeService.getTopProducts().subscribe((data) => {
            this.topProducts = data;
            this.initCharts();
        });
    }

    getMonthName(monthNumber: number): string {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        return months[monthNumber - 1];
    }

    initCharts() {
        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--text-color') || '#374151';
        const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary') || '#6b7280';
        const surfaceBorder = documentStyle.getPropertyValue('--surface-border') || '#e5e7eb';

        // Revenue trend chart
        this.revenueChartData = {
            labels: this.monthlyRevenue?.map((m) => m.month) || [],
            datasets: [
                {
                    label: 'Revenue ($)',
                    data: this.monthlyRevenue?.map((m) => m.totalRevenue) || [],
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        };

        this.revenueChartOptions = {
            maintainAspectRatio: false,
            aspectRatio: 0.6,
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder
                    }
                },
                y: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder
                    }
                }
            }
        };

        // Order status doughnut chart
        if (this.orderStatusDistribution && this.orderStatusDistribution.length > 0) {
            this.orderStatusChartData = {
                labels: this.orderStatusDistribution.map((os) => os.status),
                datasets: [
                    {
                        data: this.orderStatusDistribution.map((os) => os.count),
                        backgroundColor: ['#3b82f6', '#f59e0b', '#10b981', '#ef4444'],
                        hoverBackgroundColor: ['#059669', '#d97706', '#2563eb', '#dc2626']
                    }
                ]
            };
        }

        this.doughnutChartOptions = {
            cutout: '70%',
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            }
        };

        // Category performance bar chart
        if (this.categoryPerformance && this.categoryPerformance.length > 0) {
            this.categoryChartData = {
                labels: this.categoryPerformance.map((c) => c.categoryName),
                datasets: [
                    {
                        label: 'Revenue ($)',
                        backgroundColor: '#3b82f6',
                        data: this.categoryPerformance.map((c) => c.revenue)
                    }
                ]
            };
        }

        // Monthly comparison
        this.monthlyComparisonData = {
            labels: ['Oct 2024', 'Nov 2024', 'Dec 2024', 'Jan 2025'],
            datasets: [
                {
                    label: 'Revenue ($)',
                    backgroundColor: '#10b981',
                    data: [36800, 39500, 42300, 45100]
                },
                {
                    label: 'Orders',
                    backgroundColor: '#8b5cf6',
                    data: [187, 203, 215, 229]
                }
            ]
        };

        this.barChartOptions = {
            maintainAspectRatio: false,
            aspectRatio: 0.8,
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder
                    }
                },
                y: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder
                    }
                }
            }
        };
    }


    formatCurrency(amount: number): string {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    getRevenueChange(): number {
        if (!this.monthlyRevenue || this.monthlyRevenue.length < 2) return 0;
        var lastMonthRevenue = this.monthlyRevenue[this.monthlyRevenue.length - 1].totalRevenue || 0;
        var pastMonthRevenue = this.monthlyRevenue[this.monthlyRevenue.length - 2].totalRevenue || 0;
        return ((lastMonthRevenue - pastMonthRevenue) / pastMonthRevenue) * 100;
    }

    getMaxCategoryRevenue(): number {
        if (!this.categoryPerformance || this.categoryPerformance.length === 0) {
            return 1; // Avoid division by zero
        }
        const maxRevenue = Math.max(...this.categoryPerformance.map((c) => c.revenue));
        return maxRevenue > 0 ? maxRevenue : 1; // Ensure it's never 0
    }

    onDateRangeChange() {
        console.log('Date range changed:', this.dateRange);
        this.refreshData();
    }

    loadOrderChange() {
        this.employeeService.getOrderChange().subscribe({
            next: (res) => {
                this.orderChangeValue = res.result;
                console.log('Order change loaded:', this.orderChangeValue);
            },
            error: (err) => {
                console.log('Error loading order change:', err);
            }
        });
    }

    loadAvgOrderValue() {
        this.employeeService.getAvgOrderValue().subscribe({
            next: (res) => {
                this.avgOrderValue = res.result;
            },
            error: (err) => {
                console.log('Error loading average order value:', err);
            }
        });
    }

    loadTotalProducts() {
        this.employeeService.getTotalProducts().subscribe({
            next: (res) => {
                this.totalProducts = res.result;
                console.log('Total products loaded:', this.totalProducts);
            },
            error: (err) => {
                console.log('Error loading total products:', err);
            }
        });
    }

    loadCustomersCount() {
        this.employeeService.getCustomersCount().subscribe({
            next: (res) => {
                this.customersCount = res.result;
                console.log('Customers count loaded:', this.customersCount);
            },
            error: (err) => {
                console.log('Error loading customers count:', err);
            }
        });
    }

    getOrderChange(): number {
        return this.orderChangeValue;
    }

    getAvgOrderValue(): number {
        return this.avgOrderValue;
    }

    getTotalProducts(): number {
        return this.totalProducts;
    }

    getCustomersCount(): number {
        return this.customersCount;
    }

    onPeriodChange() {
        console.log('Period changed:', this.selectedPeriod);
        this.refreshData();
    }

    // Navigation methods (implement routing as needed)
    navigateToNewProduct() {
        console.log('Navigate to new product');
    }

    navigateToOrders() {
        console.log('Navigate to orders');
    }

    navigateToCustomers() {
        console.log('Navigate to customers');
    }

    exportReport() {
        console.log('Export report');
    }

    getLeftColumnCategories() {
        if (!this.categoryPerformance || this.categoryPerformance.length === 0) {
            return [];
        }
        const mid = Math.ceil(this.categoryPerformance.length / 2);
        return this.categoryPerformance.slice(0, mid);
    }

    getRightColumnCategories() {
        if (!this.categoryPerformance || this.categoryPerformance.length === 0) {
            return [];
        }
        const mid = Math.ceil(this.categoryPerformance.length / 2);
        return this.categoryPerformance.slice(mid);
    }
}
