import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, map } from 'rxjs';
import { CatalogService } from '../../../../core/services/catalog.service';
import { Doctor } from '../../../../shared/models/doctor.model';
import { Schedule } from '../../../../shared/models/schedule.model';

@Component({
  selector: 'app-select-schedule',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './select-schedule.component.html',
  styleUrls: ['./select-schedule.component.css']
})
export class SelectScheduleComponent implements OnInit {

  doctorId!: number;
  doctor$!: Observable<Doctor>;
  
  // Nuevo observable para los intervalos de tiempo generados
  timeSlots$!: Observable<string[]>;

  selectedDate: Date | null = new Date(); // Asumimos hoy por ahora
  selectedTime: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private catalogService: CatalogService,
    private location: Location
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
    this.doctor$ = this.catalogService.getDoctorById(this.doctorId);
    
    // Transformamos los bloques de horario en intervalos de tiempo
    this.timeSlots$ = this.catalogService.getSchedulesByDoctorId(this.doctorId).pipe(
      map(schedules => this.generateTimeSlots(schedules))
    );
  }

  /**
   * Genera intervalos de 30 minutos a partir de los bloques de horario.
   */
  private generateTimeSlots(schedules: Schedule[]): string[] {
    const slots: string[] = [];
    const appointmentDuration = 30; // Duración de la cita en minutos

    // Obtenemos el día de la semana para la fecha seleccionada (1=Lunes, ..., 7=Domingo)
    const selectedDay = this.selectedDate?.getDay();
    const dayOfWeek = selectedDay === 0 ? 7 : selectedDay;

    // Filtramos los horarios para el día seleccionado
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
          currentTime.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true })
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
}