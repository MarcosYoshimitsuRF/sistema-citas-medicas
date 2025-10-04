import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component'; 
import { authGuard } from './core/guards/auth.guard';
import { PatientLayoutComponent } from './features/patient/patient-layout/patient-layout.component';
import { PatientDashboardComponent } from './features/patient/patient-dashboard/patient-dashboard.component';
import { SearchDoctorsComponent } from './features/patient/new-appointment-flow/search-doctors/search-doctors.component';
import { SelectScheduleComponent } from './features/patient/new-appointment-flow/select-schedule/select-schedule.component';
import { AppointmentHistoryComponent } from './features/patient/appointment-history/appointment-history.component'; 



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
    // Aquí añadiremos más rutas  (/register, /patient-dashboard, etc.)
    {
        path: 'register',
        component: RegisterComponent
    },

    {
        path: 'patient-dashboard',
        component: PatientLayoutComponent, //  Cargamos el Layout como componente principal de la ruta
        canActivate: [authGuard],         // Protege el layout y todas sus rutas hijas
        children: [                       // aca definimos las rutas hijas que se renderizarán dentro del layout
            { 
                path: '', 
                component: PatientDashboardComponent 
            },
            // Aquí añadiremos más rutas hijas  ( 'new-appointment')
            {
                path: 'new-appointment', 
                component: SearchDoctorsComponent
            },

            {
                path: 'select-schedule/:doctorId', // Coincide con /patient-dashboard/select-schedule/1, /2, etc.
                component: SelectScheduleComponent
            },

            {
                path: 'history', // Coincide con /patient-dashboard/history
                component: AppointmentHistoryComponent
            }

            
        ]
    }
];