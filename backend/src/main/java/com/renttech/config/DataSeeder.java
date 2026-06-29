package com.renttech.config;

import com.renttech.modules.user.entity.Role;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.repository.RoleRepository;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(RoleRepository roleRepository, UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // Seed default roles if they don't exist
        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_USER").build()));

        Role adminRole = roleRepository.findByName("ROLE_ADMIN")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_ADMIN").build()));

        // Seed a default admin user for role-based verification if not present
        if (!userRepository.existsByEmail("admin@renttech.com")) {
            User admin = User.builder()
                    .fullName("Default Admin")
                    .email("admin@renttech.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(adminRole)
                    .build();
            userRepository.save(admin);
        }

        // Seed a default regular user for verification if not present
        if (!userRepository.existsByEmail("user@renttech.com")) {
            User user = User.builder()
                    .fullName("Default User")
                    .email("user@renttech.com")
                    .password(passwordEncoder.encode("user123"))
                    .role(userRole)
                    .build();
            userRepository.save(user);
        }
    }
}
