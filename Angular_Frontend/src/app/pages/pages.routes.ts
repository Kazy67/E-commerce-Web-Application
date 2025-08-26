import { Routes } from '@angular/router';
import { Documentation } from './documentation/documentation';
import { Crud } from './crud/crud';
import { Register } from './myPages/auth/register';
export default [
    { path: 'documentation', component: Documentation },
    { path: 'crud', component: Crud },
    { path: 'register', component: Register },
    { path: '**', redirectTo: '/notfound' }
] as Routes;
