import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, GuardResult, MaybeAsync, Router, RouterStateSnapshot } from "@angular/router";
import { AuthServiceService } from "../myservices/auth/auth-service.service";

@Injectable({
    providedIn: 'root'
})

export class RoleGuard implements CanActivate {
    constructor (private authService: AuthServiceService, private router: Router) {}

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
        const expectedRoles = route.data['roles'] as string[];

        if (!this.authService.isLoggedIn()) {
            this.router.navigateByUrl('/login');
            return false;
        }
        const userClaims = this.authService.getClaims();
        const userRole = userClaims['role'];

        if (!expectedRoles.includes(userRole)) {
            this.router.navigateByUrl('/notFound');
            return false;
        }
        return true;
    }
}