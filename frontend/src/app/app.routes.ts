import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component'; 
import { authGuard } from './core/guards/auth.guard';
import { PatientLayoutComponent } from './features/patient/patient-layout/patient-layout.component';
import { PatientDashboardComponent } from './features/patient/patient-dashboard/patient-dashboard';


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
    },

    {
        path: 'patient-dashboard',
        component: PatientLayoutComponent, // 3. Carga el Layout como componente principal de la ruta
        canActivate: [authGuard],         // 4. Protege el layout y todas sus rutas hijas
        children: [                       // 5. Define las rutas hijas que se renderizarán dentro del layout
            { 
                path: '', // Coincide con /patient-dashboard
                component: PatientDashboardComponent 
            }
            // Aquí añadiremos más rutas hijas en el futuro (ej. 'new-appointment')
        ]
    }
];