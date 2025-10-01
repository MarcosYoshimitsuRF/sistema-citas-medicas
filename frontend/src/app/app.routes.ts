import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component'; 


export const routes: Routes = [
    // Redirección por defecto: si el usuario va a la raíz, lo enviamos a /login
    { 
        path: '', 
        redirectTo: 'login', 
        pathMatch: 'full' 
    },
    // Ruta para el componente de Login
    { 
        path: 'login', 
        component: LoginComponent 
    },
    // Aquí añadiremos más rutas en el futuro (ej. /register, /patient-dashboard, etc.)
    {
        path: 'register',
        component: RegisterComponent
    }
];