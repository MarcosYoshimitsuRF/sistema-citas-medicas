import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { BehaviorSubject, forkJoin, map, Observable, of, switchMap } from 'rxjs'; 
import { AuthService } from '../../../core/services/auth.service';
import { AppointmentService } from '../../../core/services/appointment.service';
import { CatalogService } from '../../../core/services/catalog.service';
import { RouterLink } from '@angular/router';
import { Doctor } from '../../../shared/models/doctor.model';
import { Specialty } from '../../../shared/models/specialty.model';
import { Appointment } from '../../../shared/models/appointment.model';
import { ModalComponent } from '../../../shared/components/modal/modal.component';

export interface EnrichedAppointment {
  appointment: Appointment;
  doctor: Doctor;
  specialty: Specialty;
}

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ModalComponent],
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.css']
})
export class PatientDashboardComponent implements OnInit {
  enrichedAppointments$!: Observable<EnrichedAppointment[]>;
  isDetailsModalVisible = false;
  selectedAppointmentForModal: EnrichedAppointment | null = null;

  // esto sera el gatillo para refrescar la lista de citas
  private refreshAppointments$ = new BehaviorSubject<void>(undefined);

  constructor(
    private authService: AuthService,
    private appointmentService: AppointmentService,
    private catalogService: CatalogService
  ) {}

  ngOnInit(): void {
    const userDetails = this.authService.getUserDetails();
    if (userDetails && userDetails.userId) {
      const patientId = userDetails.userId;
      
      this.enrichedAppointments$ = this.refreshAppointments$.pipe(
        switchMap(() => this.appointmentService.getAppointmentsByPatientId(patientId)),
        switchMap(appointments => {
          if (appointments.length === 0) {
            return of([]);
          }
          const enrichedObs = appointments.map(app => {
            const doctor$ = this.catalogService.getDoctorById(app.doctorId);
            const specialty$ = this.catalogService.getSpecialtyById(app.specialtyId);
            
            return forkJoin({ doctor: doctor$, specialty: specialty$ }).pipe(
              map(({ doctor, specialty }) => ({
                appointment: app,
                doctor,
                specialty
              }))
            );
          });
          return forkJoin(enrichedObs);
        })
      );
    }
  }

  openDetailsModal(item: EnrichedAppointment): void {
    this.selectedAppointmentForModal = item;
    this.isDetailsModalVisible = true;
  }

  closeDetailsModal(): void {
    this.isDetailsModalVisible = false;
    this.selectedAppointmentForModal = null;
  }

  cancelAppointment(appointmentId: number): void {
    const confirmation = window.confirm('¿Estás seguro de que deseas cancelar esta cita?');
    if (confirmation) {
      this.appointmentService.cancelAppointment(appointmentId).subscribe({
        next: () => {
          alert('Cita cancelada exitosamente.');
          this.refreshAppointments$.next();
        },
        error: (err) => {
          console.error('Error al cancelar la cita:', err);
          alert('Hubo un error al cancelar la cita.');
        }
      });
    }
  }
}