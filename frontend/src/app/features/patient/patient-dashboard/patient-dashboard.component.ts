import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs'; // 1. IMPORTAR operadores RxJS
import { Appointment } from '../../../shared/models/appointment.model';
import { AuthService } from '../../../core/services/auth.service';
import { AppointmentService } from '../../../core/services/appointment.service';
import { CatalogService } from '../../../core/services/catalog.service'; // 2. IMPORTAR CatalogService
import { RouterLink } from '@angular/router';
import { Doctor } from '../../../shared/models/doctor.model';
import { Specialty } from '../../../shared/models/specialty.model';

// 3. CREAR UNA NUEVA INTERFAZ PARA LA CITA "ENRIQUECIDA"
export interface EnrichedAppointment {
  appointment: Appointment;
  doctor: Doctor;
  specialty: Specialty;
}

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink], // Se mantiene RouterLink
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.css']
})
export class PatientDashboardComponent implements OnInit {
  // El Observable ahora será de nuestro nuevo tipo EnrichedAppointment
  enrichedAppointments$!: Observable<EnrichedAppointment[]>;

  constructor(
    private authService: AuthService,
    private appointmentService: AppointmentService,
    private catalogService: CatalogService // 4. INYECTAR CatalogService
  ) {}

  ngOnInit(): void {
    const userDetails = this.authService.getUserDetails();
    if (userDetails && userDetails.userId) {
      const patientId = userDetails.userId;
      
      // 5. IMPLEMENTAR LÓGICA DE ENRIQUECIMIENTO CON RxJS
      this.enrichedAppointments$ = this.appointmentService.getAppointmentsByPatientId(patientId).pipe(
        // switchMap se activa cuando llega la lista de citas
        switchMap(appointments => {
          if (appointments.length === 0) {
            return of([]); // Si no hay citas, devuelve un observable con un array vacío
          }
          // Para cada cita, creamos un observable que buscará su doctor y especialidad
          const enrichedObs = appointments.map(app => {
            const doctor$ = this.catalogService.getDoctorById(app.doctorId);
            const specialty$ = this.catalogService.getSpecialtyById(app.specialtyId); // Necesitaremos añadir este método
            
            // forkJoin espera a que ambas llamadas (doctor y especialidad) terminen
            return forkJoin({ doctor: doctor$, specialty: specialty$ }).pipe(
              // map combina los resultados en nuestro objeto EnrichedAppointment
              map(({ doctor, specialty }) => ({
                appointment: app,
                doctor,
                specialty
              }))
            );
          });
          // forkJoin final espera a que se completen todas las búsquedas de todas las citas
          return forkJoin(enrichedObs);
        })
      );
    }
  }
}