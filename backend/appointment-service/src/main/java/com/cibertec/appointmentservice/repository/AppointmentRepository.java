package com.cibertec.appointmentservice.repository;

import com.cibertec.appointmentservice.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;


public interface AppointmentRepository extends JpaRepository<Appointment, Integer> {

    List<Appointment> findByPatientId(Integer patientId);// Listar citas por paciente

    List<Appointment> findByDoctorId(Integer doctorId);// Listar citas por doctor

    /**
     * Busca una cita específica por doctor, fecha y hora para evitar duplicados.
     * @return Un Optional que contendrá la cita si ya existe una con esos datos.
     */
    Optional<Appointment> findByDoctorIdAndDateAndTime(Integer doctorId, LocalDate date, LocalTime time);

    /**
     * Busca todas las citas de un doctor en una fecha específica.
     * @return Una lista de citas agendadas para ese doctor y esa fecha.
     */
    List<Appointment> findByDoctorIdAndDate(Integer doctorId, LocalDate date);

    /**
     * Busca una cita por doctor, fecha y hora, excluyendo un ID específico.
     * @return Un Optional que contendrá la cita conflictiva si existe.
     */
    Optional<Appointment> findByDoctorIdAndDateAndTimeAndIdNot(Integer doctorId, LocalDate date, LocalTime time, Integer id);
}