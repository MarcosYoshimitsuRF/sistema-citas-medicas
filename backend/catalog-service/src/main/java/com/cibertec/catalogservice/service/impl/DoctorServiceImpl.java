package com.cibertec.catalogservice.service.impl;

import com.cibertec.catalogservice.entity.Doctor;
import com.cibertec.catalogservice.entity.Specialty;
import com.cibertec.catalogservice.event.DoctorRegistrationEvent;
import com.cibertec.catalogservice.repository.DoctorRepository;
import com.cibertec.catalogservice.repository.SpecialtyRepository;
import com.cibertec.catalogservice.service.DoctorService;
import jakarta.persistence.EntityNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DoctorServiceImpl implements DoctorService {

    private static final Logger logger = LoggerFactory.getLogger(DoctorServiceImpl.class);

    private final DoctorRepository doctorRepository;
    private final SpecialtyRepository specialtyRepository;

    public DoctorServiceImpl(DoctorRepository doctorRepository, SpecialtyRepository specialtyRepository) {
        this.doctorRepository = doctorRepository;
        this.specialtyRepository = specialtyRepository;
    }

    @Override
    public Doctor createDoctorFromEvent(DoctorRegistrationEvent event) {
        logger.info("Procesando evento de registro para crear perfil de doctor con userId: {}", event.userId());

        // Verificamos idempotencia para no procesar eventos duplicados
        if (doctorRepository.existsByUserId(event.userId())) {
            logger.warn("Se recibió un evento de registro duplicado para el userId: {}. Se ignora el evento.", event.userId());
            return null; // Salimos para no crear un duplicado
        }

        // Buscamos la entidad Specialty
        Specialty specialty = specialtyRepository.findById(event.specialtyId())
                .orElseThrow(() -> new EntityNotFoundException("Especialidad no encontrada con id: " + event.specialtyId() + " para el evento del userId: " + event.userId()));

        //Construimos la nueva entidad Doctor
        Doctor newDoctor = Doctor.builder()
                .userId(event.userId())
                .firstName(event.firstName())
                .lastName(event.lastName())
                .email(event.email())
                .specialty(specialty)
                .build();

        // Guardamos y devolvemos la nueva entidad
        Doctor savedDoctor = doctorRepository.save(newDoctor);
        logger.info("Perfil de doctor creado exitosamente con ID: {} para el userId: {}", savedDoctor.getId(), savedDoctor.getUserId());
        return savedDoctor;
    }


    @Override
    public List<Doctor> findAll() {
        return doctorRepository.findAll();
    }

    @Override
    public Optional<Doctor> findById(Integer id) {
        return doctorRepository.findById(id);
    }

    @Override
    public Doctor save(Doctor doctor) {
        return doctorRepository.save(doctor);
    }

    @Override
    public void deleteById(Integer id) {
        doctorRepository.deleteById(id);
    }

    @Override
    public List<Doctor> findBySpecialtyId(Integer specialtyId) {
        return doctorRepository.findBySpecialtyId(specialtyId);
    }

    @Override
    public Optional<Doctor> findByEmail(String email) {
        return doctorRepository.findByEmail(email);
    }
}