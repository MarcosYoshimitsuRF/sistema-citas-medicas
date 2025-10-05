package com.cibertec.appointmentservice.service.impl;

import com.cibertec.appointmentservice.client.CatalogClient;
import com.cibertec.appointmentservice.dto.ScheduleDto;
import com.cibertec.appointmentservice.entity.Appointment;
import com.cibertec.appointmentservice.repository.AppointmentRepository;
import com.cibertec.appointmentservice.service.AppointmentService;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AppointmentServiceImpl implements AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;
    @Autowired
    private CatalogClient catalogClient;
    @Autowired
    private RabbitTemplate rabbitTemplate;
    @Value("${rabbitmq.exchange.name}")
    private String exchangeName;
    @Value("${rabbitmq.routing-key.name}")
    private String routingKey;


    @Override
    public Appointment save(Appointment appointment) {
        appointmentRepository.findByDoctorIdAndDateAndTime(
                appointment.getDoctorId(),
                appointment.getDate(),
                appointment.getTime()
        ).ifPresent(existingAppointment -> {
            throw new RuntimeException("Error: El horario seleccionado ya no está disponible. Por favor, elija otro.");
        });

        catalogClient.findDoctorById(appointment.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Error: El doctor con ID " + appointment.getDoctorId() + " no existe."));
        catalogClient.findSpecialtyById(appointment.getSpecialtyId())
                .orElseThrow(() -> new RuntimeException("Error: La especialidad con ID " + appointment.getSpecialtyId() + " no existe."));

        List<ScheduleDto> doctorSchedules = catalogClient.findSchedulesByDoctorId(appointment.getDoctorId());
        boolean isAvailable = isWithinSchedule(appointment, doctorSchedules);
        if (!isAvailable) {
            throw new RuntimeException("Error: El doctor no está disponible en la fecha y hora seleccionadas.");
        }

        Appointment newAppointment = appointmentRepository.save(appointment);

        String message = "Nueva cita creada con ID: " + newAppointment.getId() + " para el paciente ID: " + newAppointment.getPatientId();
        rabbitTemplate.convertAndSend(exchangeName, routingKey, message);

        return newAppointment;
    }

    @Override
    public List<String> findAvailableTimeSlots(Integer doctorId, LocalDate date) {
        // obtenemos el horario general del doctor
        List<ScheduleDto> workSchedules = catalogClient.findSchedulesByDoctorId(doctorId);

        // obtenemos las citas ya agendadas para ese día
        List<Appointment> bookedAppointments = appointmentRepository.findByDoctorIdAndDate(doctorId, date);
        Set<LocalTime> bookedTimes = bookedAppointments.stream()
                .map(Appointment::getTime)
                .collect(Collectors.toSet());

        // generamos todos los slots posibles y filtrar los ocupados
        List<String> availableSlots = new ArrayList<>();
        int dayOfWeekValue = date.getDayOfWeek().getValue();
        final int appointmentDuration = 30; // Duración de la cita en minutos
        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm");

        workSchedules.stream()
                // filtramos los bloques de horario para el día seleccionado
                .filter(schedule -> schedule.dayOfWeek().equals(dayOfWeekValue))
                .forEach(schedule -> {
                    LocalTime currentTime = schedule.startTime();
                    while (currentTime.isBefore(schedule.endTime())) {
                        // Si el slot actual NO está en la lista de los ya reservados
                        if (!bookedTimes.contains(currentTime)) {
                            availableSlots.add(currentTime.format(timeFormatter));
                        }
                        // Avanzar al siguiente slot
                        currentTime = currentTime.plusMinutes(appointmentDuration);
                    }
                });

        return availableSlots;
    }

    private boolean isWithinSchedule(Appointment appointment, List<ScheduleDto> schedules) {
        DayOfWeek appointmentDay = appointment.getDate().getDayOfWeek();
        int dayOfWeekValue = appointmentDay.getValue();
        return schedules.stream().anyMatch(schedule ->
                schedule.dayOfWeek().equals(dayOfWeekValue) &&
                        !appointment.getTime().isBefore(schedule.startTime()) &&
                        appointment.getTime().isBefore(schedule.endTime())
        );
    }

    @Override
    public List<Appointment> findAll() { return appointmentRepository.findAll(); }
    @Override
    public Optional<Appointment> findById(Integer id) { return appointmentRepository.findById(id); }
    @Override
    public void deleteById(Integer id) { appointmentRepository.deleteById(id); }
    @Override
    public List<Appointment> findByPatientId(Integer patientId) { return appointmentRepository.findByPatientId(patientId); }
    @Override
    public List<Appointment> findByDoctorId(Integer doctorId) { return appointmentRepository.findByDoctorId(doctorId); }

    @Override
    public List<Appointment> findByDoctorIdAndDate(Integer doctorId, LocalDate date) {
        return appointmentRepository.findByDoctorIdAndDate(doctorId, date);
    }
}