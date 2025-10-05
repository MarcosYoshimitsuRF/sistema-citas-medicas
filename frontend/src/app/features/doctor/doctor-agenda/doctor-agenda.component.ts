import { Component, OnInit } from '@angular/core';
import { CommonModule, formatDate } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { BehaviorSubject, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { AppointmentService } from '../../../core/services/appointment.service';
import { CatalogService } from '../../../core/services/catalog.service';
import { Appointment } from '../../../shared/models/appointment.model';
import { Doctor } from '../../../shared/models/doctor.model';
import { PatientInfo } from '../../../shared/models/patient-info.model'; 

export interface EnrichedDoctorAppointment {
  appointment: Appointment;
  patient: PatientInfo; 
}

@Component({
  selector: 'app-doctor-agenda',
  standalone: true,
  imports: [ CommonModule, MatDatepickerModule, MatNativeDateModule ],
  templateUrl: './doctor-agenda.component.html',
  styleUrls: ['./doctor-agenda.component.css']
})
export class DoctorAgendaComponent implements OnInit {
  
  selectedDate$ = new BehaviorSubject<Date>(new Date());
  enrichedAppointments$!: Observable<EnrichedDoctorAppointment[]>;
  doctor: Doctor | null = null;

  constructor(
    private authService: AuthService,
    private appointmentService: AppointmentService,
    private catalogService: CatalogService
  ) {}

  ngOnInit(): void {
    const userDetails = this.authService.getUserDetails();
    if (userDetails && userDetails.sub) {
      
      this.enrichedAppointments$ = this.catalogService.getDoctorByEmail(userDetails.sub).pipe(
        tap(doctor => this.doctor = doctor), // Guardamos el perfil del doctor
        switchMap(doctor => {
          if (!doctor) return of([]);
          // Escuchamos los cambios en la fecha seleccionada
          return this.selectedDate$.pipe(
            switchMap(date => {
              const formattedDate = formatDate(date, 'yyyy-MM-dd', 'en-US');
              // Pedimos las citas para este doctor y esta fecha
              return this.appointmentService.getDoctorAppointmentsByDate(doctor.id, formattedDate);
            }),
            // Enriquecemos la lista con los datos del paciente
            switchMap(appointments => {
              if (appointments.length === 0) {
                return of([]);
              }
              const patientRequests = appointments.map(app => 
                this.authService.getUserById(app.patientId).pipe(
                  map(patient => ({ appointment: app, patient: patient as PatientInfo }))
                )
              );
              return forkJoin(patientRequests);
            })
          );
        })
      );
    }
  }

  // Métodos para cambiar la fecha desde la UI
  changeDay(amount: number): void {
    const currentDate = this.selectedDate$.value;
    // Creamos una nueva instancia de Date para evitar mutaciones
    const newDate = new Date(currentDate.getTime());
    newDate.setDate(currentDate.getDate() + amount);
    this.selectedDate$.next(newDate);
  }

  onDateChange(newDate: Date | null): void {
    if (newDate) {
      this.selectedDate$.next(newDate);
    }
  }
}