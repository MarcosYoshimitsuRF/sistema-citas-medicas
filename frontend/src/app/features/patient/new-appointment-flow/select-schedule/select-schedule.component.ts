import { CommonModule, Location, formatDate } from '@angular/common';
import { Component, Inject, LOCALE_ID, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { CatalogService } from '../../../../core/services/catalog.service';
import { Doctor } from '../../../../shared/models/doctor.model';
import { Schedule } from '../../../../shared/models/schedule.model';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { AppointmentService } from '../../../../core/services/appointment.service';
import { AuthService } from '../../../../core/services/auth.service';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReactiveFormsModule } from '@angular/forms';


@Component({
  selector: 'app-select-schedule',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ModalComponent,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './select-schedule.component.html',
  styleUrls: ['./select-schedule.component.css']
})
export class SelectScheduleComponent implements OnInit {
  doctorId!: number;
  doctor$!: Observable<Doctor>;
  timeSlots$!: Observable<string[]>;

  selectedDoctor: Doctor | null = null;
  selectedDate: Date = new Date();
  selectedTime: string | null = null;

  isConfirmModalVisible = false;

  constructor(
    private route: ActivatedRoute,
    private catalogService: CatalogService,
    private appointmentService: AppointmentService,
    private authService: AuthService,
    private router: Router,
    private location: Location,
    @Inject(LOCALE_ID) private locale: string
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('doctorId');
      if (id) {
        this.doctorId = +id;
        this.loadDoctorData();
      }
    });
  }

  loadDoctorData(): void {
    this.doctor$ = this.catalogService.getDoctorById(this.doctorId).pipe(
      tap(doctor => this.selectedDoctor = doctor)
    );
    // Disparamos la carga de horarios para la fecha actual al inicio
    this.updateScheduleForDate(this.selectedDate);
  }

  updateScheduleForDate(date: Date): void {
    this.selectedDate = date;
    this.selectedTime = null; // Reinicianamos la hora seleccionada al cambiar de día
    this.timeSlots$ = this.catalogService.getSchedulesByDoctorId(this.doctorId).pipe(
      map(schedules => this.generateTimeSlots(schedules))
    );
  }

  private generateTimeSlots(schedules: Schedule[]): string[] {
    const slots: string[] = [];
    const appointmentDuration = 30;
    const selectedDay = this.selectedDate?.getDay();
    const dayOfWeek = selectedDay === 0 ? 7 : selectedDay;

    const daySchedules = schedules.filter(s => s.dayOfWeek === dayOfWeek);

    daySchedules.forEach(schedule => {
      const [startHour, startMinute] = schedule.startTime.split(':').map(Number);
      const [endHour, endMinute] = schedule.endTime.split(':').map(Number);

      let currentTime = new Date();
      currentTime.setHours(startHour, startMinute, 0, 0);

      let endTime = new Date();
      endTime.setHours(endHour, endMinute, 0, 0);

      while (currentTime < endTime) {
        slots.push(
          currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
        );
        currentTime.setMinutes(currentTime.getMinutes() + appointmentDuration);
      }
    });
    return slots;
  }

  selectTime(time: string): void {
    this.selectedTime = time;
  }

  goBack(): void {
    this.location.back();
  }

  openConfirmModal(): void {
    this.isConfirmModalVisible = true;
  }

  closeConfirmModal(): void {
    this.isConfirmModalVisible = false;
  }

  confirmAppointment(): void {
    const userDetails = this.authService.getUserDetails();
    if (!userDetails || !this.selectedDoctor || !this.selectedDate || !this.selectedTime) {
      console.error('Faltan datos para confirmar la cita');
      return;
    }
    
    const date = formatDate(this.selectedDate, 'yyyy-MM-dd', this.locale);

    const appointmentData = {
      patientId: userDetails.userId,
      doctorId: this.selectedDoctor.id,
      specialtyId: this.selectedDoctor.specialty.id,
      date: date,
      time: `${this.selectedTime}:00`,
      status: 'PENDIENTE'
    };

    this.appointmentService.createAppointment(appointmentData).subscribe({
      next: (newAppointment) => {
        console.log('Cita creada exitosamente!', newAppointment);
        alert('¡Tu cita ha sido agendada con éxito!');
        this.closeConfirmModal();
        this.router.navigate(['/patient-dashboard']);
      },
      error: (err) => {
        console.error('Error al crear la cita:', err);
        alert('Hubo un error al agendar tu cita. Por favor, intenta de nuevo.');
        this.closeConfirmModal();
      }
    });
  }
}