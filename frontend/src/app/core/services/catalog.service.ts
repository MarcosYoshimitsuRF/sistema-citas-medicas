import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Specialty } from '../../shared/models/specialty.model'; // <-- 1. IMPORTAR MODELOS
import { Doctor } from '../../shared/models/doctor.model';
import { Schedule } from '../../shared/models/schedule.model';

@Injectable({
  providedIn: 'root'
})
export class CatalogService {

  private readonly apiUrl = 'http://localhost:8080/catalog';

  constructor(private http: HttpClient) { }

  /**
   * Obtiene la lista completa de especialidades.
   * @returns Un Observable con un arreglo de tipo Specialty.
   */
  getSpecialties(): Observable<Specialty[]> { 
    return this.http.get<Specialty[]>(`${this.apiUrl}/specialties`);
  }

  /**
   * Obtiene la lista completa de doctores.
   * @returns Un Observable con un arreglo de tipo Doctor.
   */
  getDoctors(): Observable<Doctor[]> { 
    return this.http.get<Doctor[]>(`${this.apiUrl}/doctors`);
  }

  /**
   * Obtiene los doctores filtrados por el ID de una especialidad.
   * @param specialtyId El ID de la especialidad por la que se quiere filtrar.
   * @returns Un Observable con un arreglo de doctores que pertenecen a esa especialidad.
   */
  getDoctorsBySpecialtyId(specialtyId: number): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.apiUrl}/doctors/specialty/${specialtyId}`);
  }

  /**
   * Obtiene los detalles de un doctor específico por su ID.
   * @param doctorId El ID del doctor a buscar.
   * @returns Un Observable con el objeto del doctor.
   */
  getDoctorById(doctorId: number): Observable<Doctor> {
    return this.http.get<Doctor>(`${this.apiUrl}/doctors/${doctorId}`);
  }

  // --- AÑADIR ESTE NUEVO MÉTODO ---
  /**
   * Obtiene los detalles de una especialidad específica por su ID.
   * @param specialtyId El ID de la especialidad a buscar.
   * @returns Un Observable con el objeto de la especialidad.
   */
  getSpecialtyById(specialtyId: number): Observable<Specialty> {
    return this.http.get<Specialty>(`${this.apiUrl}/specialties/${specialtyId}`);
  }

  /**
   * Obtiene los horarios disponibles para un doctor específico.
   * @param doctorId El ID del doctor.
   * @returns Un Observable con un arreglo de horarios.
   */
  getSchedulesByDoctorId(doctorId: number): Observable<Schedule[]> {
    return this.http.get<Schedule[]>(`${this.apiUrl}/schedules/doctor/${doctorId}`);
  }
}