package com.savebite.app;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final UserAccountRepository userRepo;
    private final BundlePostingRepository bundleRepo;
    private final IssueReportRepository issueRepo;
    private final ReservationRepository reservationRepo;

    public AdminController(UserAccountRepository userRepo, BundlePostingRepository bundleRepo,
                           IssueReportRepository issueRepo, ReservationRepository reservationRepo) {
        this.userRepo = userRepo;
        this.bundleRepo = bundleRepo;
        this.issueRepo = issueRepo;
        this.reservationRepo = reservationRepo;
    }

    @GetMapping("/stats")
    public Stats stats() {
        return new Stats(userRepo.count(), userRepo.countByRole(UserAccount.Role.SELLER),
                userRepo.countByRole(UserAccount.Role.ORG_ADMIN), bundleRepo.count(),
                reservationRepo.count(), issueRepo.count());
    }

    @GetMapping("/users")
    public List<UserSummary> users() {
        return userRepo.findAll().stream().map(UserSummary::from).toList();
    }

    @PutMapping("/users/{id}/enabled")
    public ResponseEntity<?> setEnabled(@PathVariable UUID id, @RequestBody EnabledRequest request) {
        var user = userRepo.findById(id).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();
        user.setEnabled(request.isEnabled());
        return ResponseEntity.ok(UserSummary.from(userRepo.save(user)));
    }

    @GetMapping("/bundles")
    public List<BundlePosting> bundles() {
        return bundleRepo.findAll();
    }

    @DeleteMapping("/bundles/{id}")
    public ResponseEntity<?> removeBundle(@PathVariable UUID id) {
        var bundle = bundleRepo.findById(id).orElse(null);
        if (bundle == null) return ResponseEntity.notFound().build();
        bundle.setStatus(BundlePosting.Status.CANCELLED);
        return ResponseEntity.ok(bundleRepo.save(bundle));
    }

    @GetMapping("/issues")
    public List<IssueReport> issues() {
        return issueRepo.findAll();
    }

    public record Stats(long totalUsers, long sellers, long organisations, long totalBundles,
                        long totalReservations, long totalIssueReports) {}
    public record UserSummary(UUID userId, String email, UserAccount.Role role, boolean enabled, Instant createdAt) {
        static UserSummary from(UserAccount user) {
            return new UserSummary(user.getUserId(), user.getEmail(), user.getRole(), user.isEnabled(), user.getCreatedAt());
        }
    }
    public static class EnabledRequest {
        private boolean enabled;
        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
    }
}
