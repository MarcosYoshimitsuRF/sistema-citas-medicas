package com.cibertec.appointmentservice.service;

import com.cibertec.appointmentservice.entity.Appointment;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AppointmentService {
    List<Appointment> findAll();
    Optional<Appointment> findById(Integer id);
    Appointment save(Appointment appointment);
    void deleteById(Integer id);
    List<Appointment> findByPatientId(Integer patientId);
    List<Appointment> findByDoctorId(Integer doctorId);

    /**
     * Calculamos los intervalos de tiempo realmente disponibles para un doctor en una fecha específica.
     * @param doctorId El ID del doctor.
     * @param date La fecha para la cual se quiere consultar la disponibilidad.
     * @return Una lista de strings con los horarios disponibles (ej. "09:00", "09:30").
     */
    List<String> findAvailableTimeSlots(Integer doctorId, LocalDate date);
}