import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Appointment } from '../../../shared/models/appointment.model';
import { AuthService } from '../../../core/services/auth.service';
import { AppointmentService } from '../../../core/services/appointment.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [
    CommonModule, // Necesario para usar *ngFor y *ngIf en el HTML
    RouterLink  // Necesario para usar [routerLink] en el HTML
    ],
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.css']
})
export class PatientDashboardComponent implements OnInit {

  // un Observable para manejar los datos de forma reactiva
  appointments$!: Observable<Appointment[]>;

  constructor(
    private authService: AuthService,
    private appointmentService: AppointmentService
  ) {}

  ngOnInit(): void {
    const userDetails = this.authService.getUserDetails();

    if (userDetails && userDetails.userId) {
      const patientId = userDetails.userId;
      // Asignamos el observable directamente 
      this.appointments$ = this.appointmentService.getAppointmentsByPatientId(patientId);
    }
  }
}