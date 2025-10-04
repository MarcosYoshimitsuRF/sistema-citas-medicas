import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Appointment } from '../../shared/models/appointment.model';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {

  private readonly apiUrl = 'http://localhost:8080/appointments'; 

  constructor(private http: HttpClient) { }

  /**
   * Obtiene todas las citas de un paciente específico.
   * @param patientId El ID del paciente.
   * @returns Un Observable con un arreglo de citas.
   */
  getAppointmentsByPatientId(patientId: number): Observable<Appointment[]> { // <-- 2. APLICAR TIPO ESTRICTO
    return this.http.get<Appointment[]>(`${this.apiUrl}/patient/${patientId}`);
  }

  // Aquí añadiremos los métodos (crear, cancelar, etc.)
  /**
   * Envía una nueva cita al backend para ser creada.
   * @param appointmentData El objeto de la cita a crear.
   * @returns Un Observable con la cita recién creada por el backend.
   */
  createAppointment(appointmentData: any): Observable<Appointment> {
    return this.http.post<Appointment>(this.apiUrl, appointmentData);
  }
}