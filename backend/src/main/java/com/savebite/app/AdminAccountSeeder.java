package com.savebite.app;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminAccountSeeder implements ApplicationRunner {
    private final UserAccountRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String password;

    public AdminAccountSeeder(UserAccountRepository userRepo, PasswordEncoder passwordEncoder,
                              @Value("${admin.email:${ADMIN_EMAIL:admin@savebite.local}}") String email,
                              @Value("${admin.password:${ADMIN_PASSWORD:SaveBiteAdmin123!}}") String password) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.email = email;
        this.password = password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepo.existsByEmail(email)) return;
        UserAccount admin = new UserAccount();
        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(UserAccount.Role.ADMIN);
        userRepo.save(admin);
    }
}
