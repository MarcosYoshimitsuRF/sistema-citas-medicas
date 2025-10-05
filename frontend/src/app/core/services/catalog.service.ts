import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Specialty } from '../../shared/models/specialty.model';
import { Doctor } from '../../shared/models/doctor.model';
import { Schedule } from '../../shared/models/schedule.model';

@Injectable({
  providedIn: 'root'
})
export class CatalogService {
  private readonly apiUrl = 'http://localhost:8080/catalog';

  constructor(private http: HttpClient) { }

  getSpecialties(): Observable<Specialty[]> {
    return this.http.get<Specialty[]>(`${this.apiUrl}/specialties`);
  }

  getDoctors(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.apiUrl}/doctors`);
  }

  getDoctorsBySpecialtyId(specialtyId: number): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.apiUrl}/doctors/specialty/${specialtyId}`);
  }
  
  getDoctorById(doctorId: number): Observable<Doctor> {
    return this.http.get<Doctor>(`${this.apiUrl}/doctors/${doctorId}`);
  }

  getSpecialtyById(specialtyId: number): Observable<Specialty> {
    return this.http.get<Specialty>(`${this.apiUrl}/specialties/${specialtyId}`);
  }

  
  getDoctorByEmail(email: string): Observable<Doctor> {
    return this.http.get<Doctor>(`${this.apiUrl}/doctors/by-email/${email}`);
  }

  getSchedulesByDoctorId(doctorId: number): Observable<Schedule[]> {
    return this.http.get<Schedule[]>(`${this.apiUrl}/schedules/doctor/${doctorId}`);
  }
}