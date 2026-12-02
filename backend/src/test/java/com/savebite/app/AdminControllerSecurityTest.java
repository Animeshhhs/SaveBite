package com.savebite.app;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AdminControllerSecurityTest {
    @Autowired MockMvc mvc;
    @Autowired UserAccountRepository userRepo;
    @Autowired SellerRepository sellerRepo;
    @Autowired BundlePostingRepository bundleRepo;
    @Autowired JwtUtil jwtUtil;
    @Autowired PasswordEncoder passwordEncoder;

    private UserAccount admin;
    private UserAccount sellerUser;
    private BundlePosting bundle;

    @BeforeEach
    void setUp() {
        admin = account("admin-security@test.local", UserAccount.Role.ADMIN);
        sellerUser = account("seller-security@test.local", UserAccount.Role.SELLER);
        Seller seller = new Seller(); seller.setName("Test seller"); seller.setUser(sellerUser);
        seller = sellerRepo.save(seller);
        bundle = new BundlePosting();
        bundle.setSeller(seller); bundle.setTitle("Test bundle");
        bundle.setPickupStartAt(Instant.now().plusSeconds(3600));
        bundle.setPickupEndAt(Instant.now().plusSeconds(7200));
        bundle.setPriceCents(100); bundle.setStatus(BundlePosting.Status.ACTIVE);
        bundle = bundleRepo.save(bundle);
    }

    private UserAccount account(String email, UserAccount.Role role) {
        UserAccount account = new UserAccount(); account.setEmail(email);
        account.setPasswordHash(passwordEncoder.encode("test-password")); account.setRole(role);
        return userRepo.save(account);
    }

    @Test
    void adminTokenCanUseAllAdminEndpoints() throws Exception {
        String token = jwtUtil.generateToken(admin.getUserId(), admin.getEmail(), admin.getRole());
        var auth = "Bearer " + token;
        mvc.perform(get("/api/admin/stats").header("Authorization", auth)).andExpect(status().isOk());
        mvc.perform(get("/api/admin/users").header("Authorization", auth)).andExpect(status().isOk());
        mvc.perform(put("/api/admin/users/{id}/enabled", sellerUser.getUserId()).header("Authorization", auth)
                .contentType(MediaType.APPLICATION_JSON).content("{\"enabled\":false}" )).andExpect(status().isOk());
        mvc.perform(get("/api/admin/bundles").header("Authorization", auth)).andExpect(status().isOk());
        mvc.perform(delete("/api/admin/bundles/{id}", bundle.getPostingId()).header("Authorization", auth)).andExpect(status().isOk());
        mvc.perform(get("/api/admin/issues").header("Authorization", auth)).andExpect(status().isOk());
    }

    @Test
    void sellerTokenAndAnonymousRequestsAreDenied() throws Exception {
        String sellerToken = jwtUtil.generateToken(sellerUser.getUserId(), sellerUser.getEmail(), sellerUser.getRole());
        String[] paths = {"/api/admin/stats", "/api/admin/users", "/api/admin/users/" + sellerUser.getUserId() + "/enabled",
                "/api/admin/bundles", "/api/admin/bundles/" + bundle.getPostingId(), "/api/admin/issues"};
        for (String path : paths) {
            mvc.perform(get(path).header("Authorization", "Bearer " + sellerToken)).andExpect(status().isForbidden());
            mvc.perform(get(path)).andExpect(status().isUnauthorized());
        }
    }
}
