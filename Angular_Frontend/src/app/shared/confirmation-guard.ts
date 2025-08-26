import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, Router } from "@angular/router";
import { AuthServiceService } from "../myservices/auth/auth-service.service";

@Injectable({
  providedIn: "root"
})

export class ConfirmationGuard implements CanActivate {
    constructor(private authService: AuthServiceService, private router: Router) {}
    
    canActivate(route: ActivatedRouteSnapshot): boolean {
        if (!this.authService.isLoggedIn()) {
            this.router.navigateByUrl('/login');
            return false;
        }

        const orderId = route.queryParams['orderId'];

        if(!orderId) {
            this.router.navigateByUrl('/customer-dashboard');
            return false;
        }
        const confirmedOrders = JSON.parse(sessionStorage.getItem('confirmedOrders') || '[]');

        if (confirmedOrders.includes(orderId)) {
            this.router.navigateByUrl('/customer-dashboard');
            return false;
        }
        return true;
    }
}