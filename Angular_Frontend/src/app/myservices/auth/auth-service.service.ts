import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Customer } from '../../pages/myPages/auth/register';
import { LoginForm } from '../../pages/myPages/auth/login';
import { TOKEN_KEY } from '../../shared/constants';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthServiceService {
    constructor(private http: HttpClient, private router: Router) {}

    private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.isLoggedIn());
    public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

    authUrl: string = 'https://localhost:7087/Auth';

    createCustomer(customer: Customer) {
        return this.http.post(this.authUrl + '/create-customer', customer);
    }

    loginUser(user: LoginForm) {
        return this.http.post(this.authUrl + '/sign-in', user);
    }

    getToken(): string | null{
        return localStorage.getItem(TOKEN_KEY);
    }

    isLoggedIn(){
        return localStorage.getItem(TOKEN_KEY) != null ? true : false;
    }

    getClaims(){
        return JSON.parse(window.atob(this.getToken()!.split('.')[1]));
    }

    getUserRole(){
        const claims = this.getClaims();
        return claims['role'];
    }

    isManager(){
        return this.getUserRole() === 'Manager';
    }
    isEmployee(){
        return this.getUserRole() === 'Employee';
    }

    isCustomer(){
        return this.getUserRole() === 'Customer';
    }

    logout() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.clear();

        sessionStorage.clear();

        this.isAuthenticatedSubject.next(false);

        this.router.navigate(['/login'], { replaceUrl: true });
    }

    setAuthenticationState(token: string){
        localStorage.setItem(TOKEN_KEY, token);
        this.isAuthenticatedSubject.next(true);
    }
}
