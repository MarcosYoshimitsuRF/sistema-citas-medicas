package com.cibertec.appointmentservice.service.impl;

import com.cibertec.appointmentservice.entity.Appointment;
import com.cibertec.appointmentservice.repository.AppointmentRepository;
import com.cibertec.appointmentservice.service.AppointmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class AppointmentServiceImpl implements AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Override
    public List<Appointment> findAll() {
        return appointmentRepository.findAll();
    }

    @Override
    public Optional<Appointment> findById(Integer id) {
        return appointmentRepository.findById(id);
    }

    @Override
    public Appointment save(Appointment appointment) {
        return appointmentRepository.save(appointment);
    }

    @Override
    public void deleteById(Integer id) {
        appointmentRepository.deleteById(id);
    }

    @Override
    public List<Appointment> findByPatientId(Integer patientId) {
        return appointmentRepository.findByPatientId(patientId);
    }

    @Override
    public List<Appointment> findByDoctorId(Integer doctorId) {
        return appointmentRepository.findByDoctorId(doctorId);
    }
}