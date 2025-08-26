import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Documentation } from './app/pages/documentation/documentation';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';
import { Login } from './app/pages/myPages/auth/login';
import { Register } from './app/pages/myPages/auth/register';
import { CustomerDashboard } from './app/pages/dashboard/customer-dashboard';
import { RegisterEmployeeComponent } from './app/pages/myPages/manager/register-employee';
import { RoleGuard } from './app/shared/role.guard';
import { CreateNewCategoryComponent } from './app/pages/myPages/employee/create-new-category.component';
import { CreateNewProductComponent } from './app/pages/myPages/employee/create-new-product.component';
import { AddProductVariantsComponent } from './app/pages/myPages/employee/add-product-variants.component';
import { ListProductsComponent } from './app/pages/myPages/customer/list-products.component';
import { ProductDetailsComponent } from './app/pages/myPages/customer/product-details.component';
import { PaymentPageComponent } from './app/pages/myPages/customer/payment-page.component';
import { UpdateAddressComponent } from './app/pages/myPages/customer/update-address.component';
import { UpdateProfileComponent } from './app/pages/myPages/customer/update-profile.component';
import { AuthGuard } from './app/myservices/auth/auth.guard';
import { BasketPageComponent } from './app/pages/myPages/customer/basket-page.component';
import { OrderConfirmationComponent } from './app/pages/myPages/customer/order-confirmation.component';
import { ConfirmationGuard } from './app/shared/confirmation-guard';
import { MyOrdersComponent } from './app/pages/myPages/customer/my-orders.component';
import { StatisticsComponent } from './app/pages/myPages/employee/statistics.component';
import { EmployeeProfileComponent } from './app/pages/myPages/employee/employee-profile.component';
import { ManageProductsComponent } from './app/pages/myPages/employee/manage-products.component';
import { UpdateProductComponent } from './app/pages/myPages/employee/update-product.component';
import { EmployeesComponent } from './app/pages/myPages/manager/employees.component';
import { PromoteEmployeeComponent } from './app/pages/myPages/manager/promote-employee.component';
import { OrdersComponent } from './app/pages/myPages/employee/orders.component';
import { CreateMeetingComponent } from './app/pages/myPages/manager/create-meeting.component';
import { MeetingsComponent } from './app/pages/myPages/employee/meetings.component';
import { DailyActivityComponent } from './app/pages/myPages/employee/daily-activity.component';
import { ActivitiesComponent } from './app/pages/myPages/manager/activities.component';

export const appRoutes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },

    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'register-employee', component: RegisterEmployeeComponent, canActivate: [RoleGuard], data: { roles: ['Manager'] } },
    { path: 'payment-page', component: PaymentPageComponent },
    { path: 'order-confirmation', component: OrderConfirmationComponent, canActivate: [AuthGuard, ConfirmationGuard] },

    {
        path: '',
        component: AppLayout,
        children: [
            { path: 'dashboard', component: Dashboard },
            { path: 'customer-dashboard', component: CustomerDashboard, canActivate: [AuthGuard] },
            { path: 'add-new-category', component: CreateNewCategoryComponent, canActivate: [RoleGuard], data: { roles: ['Manager', 'Employee'] } },
            { path: 'add-new-product', component: CreateNewProductComponent, canActivate: [RoleGuard], data: { roles: ['Manager', 'Employee'] } },
            { path: 'add-product-variants', component: AddProductVariantsComponent, canActivate: [RoleGuard], data: { roles: ['Manager', 'Employee'] } },
            { path: 'statistics', component: StatisticsComponent, canActivate: [RoleGuard], data: { roles: ['Manager', 'Employee'] } },
            { path: 'employee-profile', component: EmployeeProfileComponent, canActivate: [RoleGuard], data: { roles: ['Employee'] } },
            { path: 'manage-products', component: ManageProductsComponent, canActivate: [RoleGuard], data: { roles: ['Manager', 'Employee'] } },
            { path: 'update-product', component: UpdateProductComponent, canActivate: [RoleGuard], data: { roles: ['Manager', 'Employee'] } },
            { path: 'orders', component: OrdersComponent, canActivate: [RoleGuard], data: { roles: ['Manager', 'Employee'] } },
            { path: 'meetings', component: MeetingsComponent, canActivate: [RoleGuard], data: { roles: ['Manager', 'Employee'] } },
            { path: 'daily-activities', component: DailyActivityComponent, canActivate: [RoleGuard], data: { roles: ['Employee'] } },
            { path: 'employees', component: EmployeesComponent, canActivate: [RoleGuard], data: { roles: ['Manager'] } },
            { path: 'promote-employee', component: PromoteEmployeeComponent, canActivate: [RoleGuard], data: { roles: ['Manager'] } },
            { path: 'create-meeting', component: CreateMeetingComponent, canActivate: [RoleGuard], data: { roles: ['Manager'] } },
            { path: 'activities', component: ActivitiesComponent, canActivate: [RoleGuard], data: { roles: ['Manager'] } },
            { path: 'list-products', component: ListProductsComponent, canActivate: [AuthGuard] },
            { path: 'product-details', component: ProductDetailsComponent, canActivate: [AuthGuard] },
            { path : 'update-address', component: UpdateAddressComponent, canActivate: [AuthGuard] },
            { path: 'update-profile', component: UpdateProfileComponent, canActivate: [AuthGuard] },
            { path: 'basket-page', component: BasketPageComponent, canActivate: [AuthGuard] },
            { path: 'my-orders', component: MyOrdersComponent, canActivate: [AuthGuard] },
            { path: 'landing', component: Landing },
            { path: 'documentation', component: Documentation },
            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') }
        ]
    },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    //wildcard route
    { path: '**', redirectTo: '/notfound' }
];
