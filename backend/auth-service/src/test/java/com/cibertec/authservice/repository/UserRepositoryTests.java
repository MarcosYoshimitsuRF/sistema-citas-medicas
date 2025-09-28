package com.cibertec.authservice.repository;

import com.cibertec.authservice.AuthServiceApplication;
import com.cibertec.authservice.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;

@DataJpaTest
@Import(AuthServiceApplication.class)
public class UserRepositoryTests {

    @Autowired
    private UserRepository userRepository;

    private User testUser;

    @BeforeEach
    void setup() {
        testUser = User.builder()
                .username("testuser")
                .password("password123")
                .firstName("Test")
                .lastName("User")
                .email("test@cibertec.edu.pe")
                .enabled(true)
                .accountNonLocked(true)
                .accountNonExpired(true)
                .credentialsNonExpired(true)
                .build();
    }

    @Test
    @DisplayName("Test para guardar un nuevo usuario")
    void testSaveUser() {
        // Act
        User savedUser = userRepository.save(testUser);

        // Assert
        assertThat(savedUser).isNotNull();
        assertThat(savedUser.getId()).isGreaterThan(0);
        assertThat(savedUser.getUsername()).isEqualTo("testuser");
    }

    @Test
    @DisplayName("Test para obtener un usuario por su username")
    void testFindByUsername() {
        // Arrange
        userRepository.save(testUser);

        // Act
        Optional<User> foundUser = userRepository.findByUsername("testuser");

        // Assert
        assertThat(foundUser).isPresent();
        assertThat(foundUser.get().getFirstName()).isEqualTo("Test");
    }

    @Test
    @DisplayName("Test para actualizar un usuario")
    void testUpdateUser() {
        // Arrange
        User savedUser = userRepository.save(testUser);
        savedUser.setEmail("updated@cibertec.edu.pe");

        // Act
        User updatedUser = userRepository.save(savedUser);

        // Assert
        assertThat(updatedUser.getEmail()).isEqualTo("updated@cibertec.edu.pe");
    }

    @Test
    @DisplayName("Test para eliminar un usuario")
    void testDeleteUser() {
        // Arrange: guardar un usuario primero
        User savedUser = userRepository.save(testUser);

        // Act
        userRepository.deleteById(savedUser.getId());
        Optional<User> deletedUser = userRepository.findById(savedUser.getId());

        // Assert
        assertThat(deletedUser).isNotPresent();
    }
}