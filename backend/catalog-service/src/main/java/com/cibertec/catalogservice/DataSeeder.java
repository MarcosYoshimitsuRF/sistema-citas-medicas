package com.cibertec.catalogservice;

import com.cibertec.catalogservice.entity.Doctor;
import com.cibertec.catalogservice.entity.Specialty;
import com.cibertec.catalogservice.repository.DoctorRepository;
import com.cibertec.catalogservice.repository.SpecialtyRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final DoctorRepository doctorRepository;
    private final SpecialtyRepository specialtyRepository;

    public DataSeeder(DoctorRepository doctorRepository, SpecialtyRepository specialtyRepository) {
        this.doctorRepository = doctorRepository;
        this.specialtyRepository = specialtyRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (specialtyRepository.count() == 0) {
            // Crear Especialidades
            Specialty cardiologia = specialtyRepository.save(new Specialty(null, "Cardiología"));
            Specialty pediatria = specialtyRepository.save(new Specialty(null, "Pediatría"));

            // Crear Doctores
            doctorRepository.save(new Doctor(null, "Juan", "Perez", cardiologia));
            doctorRepository.save(new Doctor(null, "Ana", "Gomez", pediatria));
            doctorRepository.save(new Doctor(null, "Luis", "Vega", cardiologia));

            System.out.println(">>> Datos de ejemplo (Especialidades y Doctores) creados.");
        }
    }
}