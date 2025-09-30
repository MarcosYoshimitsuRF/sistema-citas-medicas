package com.cibertec.appointmentservice.client;

import com.cibertec.appointmentservice.dto.DoctorDto;
import com.cibertec.appointmentservice.dto.ScheduleDto;
import com.cibertec.appointmentservice.dto.SpecialtyDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import java.util.Optional;

@FeignClient(name = "catalog-service")
public interface CatalogClient {

    @GetMapping("/doctors/{id}")
    Optional<DoctorDto> findDoctorById(@PathVariable("id") Integer id);

    @GetMapping("/specialties/{id}")
    Optional<SpecialtyDto> findSpecialtyById(@PathVariable("id") Integer id);

    @GetMapping("/schedules/doctor/{doctorId}")
    List<ScheduleDto> findSchedulesByDoctorId(@PathVariable("doctorId") Integer doctorId);
}