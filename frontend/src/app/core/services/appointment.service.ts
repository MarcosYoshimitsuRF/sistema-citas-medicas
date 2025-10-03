import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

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
  getAppointmentsByPatientId(patientId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/patient/${patientId}`);
  }

  // Aquí añadiremos los métodos (crear, cancelar, etc.)
}