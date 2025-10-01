package com.cibertec.authservice.service.impl;

import com.cibertec.authservice.entity.Role;
import com.cibertec.authservice.entity.User;
import com.cibertec.authservice.exception.UserAlreadyExistsException;
import com.cibertec.authservice.repository.RoleRepository;
import com.cibertec.authservice.repository.UserRepository;
import com.cibertec.authservice.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.Set;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    private static final String USER_REGISTRATION_TOPIC = "user-registration-topic";

    @Override
    public User save(User user) {
        userRepository.findByUsername(user.getUsername()).ifPresent(existingUser -> {
            throw new UserAlreadyExistsException("El nombre de usuario '" + user.getUsername() + "' ya está en uso.");
        });

        String encodedPassword = passwordEncoder.encode(user.getPassword());
        user.setPassword(encodedPassword);

        Role patientRole = roleRepository.findByName("PACIENTE")
                .orElseThrow(() -> new RuntimeException("Error: Rol 'PACIENTE' no encontrado."));
        user.setRoles(Set.of(patientRole));

        user.setEnabled(true);
        user.setAccountNonExpired(true);
        user.setAccountNonLocked(true);
        user.setCredentialsNonExpired(true);

        User newUser = userRepository.save(user);

        // Enviamos evento de auditoría a Kafka
        String auditMessage = String.format("Nuevo usuario registrado: ID=%d, Username=%s", newUser.getId(), newUser.getUsername());
        kafkaTemplate.send(USER_REGISTRATION_TOPIC, auditMessage);

        return newUser;
    }

    @Override
    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }
}