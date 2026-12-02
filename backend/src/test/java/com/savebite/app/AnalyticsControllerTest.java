package com.savebite.app;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;
import java.util.Collections;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

public class AnalyticsControllerTest {

    private MockMvc mockMvc;
    private UUID mockUserId;

    @Mock
    private BundlePostingRepository bundleRepo;
    @Mock
    private ReservationRepository reservationRepo;
    @Mock
    private IssueReportRepository issueRepo;
    @Mock
    private SellerRepository sellerRepo;

    @InjectMocks
    private AnalyticsController analyticsController;

    private final UUID sellerId = UUID.randomUUID();

    @BeforeEach
    void setup() {
        MockitoAnnotations.openMocks(this);
        mockMvc = MockMvcBuilders.standaloneSetup(analyticsController).build();

        mockUserId = UUID.randomUUID();
        UsernamePasswordAuthenticationToken auth =
            new UsernamePasswordAuthenticationToken(mockUserId, null, Collections.emptyList());
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @Test
    void testGetDashboardSuccess() throws Exception {
        UserAccount user = new UserAccount();
        user.setUserId(mockUserId);
        Seller seller = new Seller();
        seller.setName("Green Grocery");
        seller.setUser(user);
        when(sellerRepo.findById(sellerId)).thenReturn(Optional.of(seller));

        java.util.List<BundlePosting> bundles = new java.util.ArrayList<>();
        for (int i = 0; i < 14; i++) {
            BundlePosting bundle = new BundlePosting();
            bundle.setQuantityTotal(10);
            bundles.add(bundle);
        }
        when(bundleRepo.findBySeller_SellerId(sellerId)).thenReturn(bundles);

        java.util.List<Reservation> reservations = new java.util.ArrayList<>();
        for (int i = 0; i < 10; i++) {
            Reservation collected = new Reservation();
            collected.setStatus(Reservation.Status.COLLECTED);
            reservations.add(collected);
        }
        when(reservationRepo.findByPostingSellerSellerId(sellerId)).thenReturn(reservations);

        when(issueRepo.findOpenBySeller(sellerId)).thenReturn(Collections.emptyList());

        mockMvc.perform(get("/api/analytics/dashboard/" + sellerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sellerName").value("Green Grocery"))
                .andExpect(jsonPath("$.totalBundlesPosted").value(14))
                .andExpect(jsonPath("$.totalQuantity").value(140))
                .andExpect(jsonPath("$.collectedCount").value(10))
                .andExpect(jsonPath("$.sellThroughRate").value(71.4));
    }

    @Test
    void testGetDashboardNotFound() throws Exception {
        when(sellerRepo.findById(sellerId)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/analytics/dashboard/" + sellerId))
                .andExpect(status().isNotFound());
    }

    @Test
    void testGetSellThrough() throws Exception {
        UserAccount user = new UserAccount();
        user.setUserId(mockUserId);
        Seller seller = new Seller();
        seller.setUser(user);
        when(sellerRepo.findById(sellerId)).thenReturn(Optional.of(seller));

        Reservation collected = new Reservation();
        collected.setStatus(Reservation.Status.COLLECTED);
        Reservation cancelled = new Reservation();
        cancelled.setStatus(Reservation.Status.CANCELLED);
        when(reservationRepo.findByPostingSellerSellerId(sellerId))
                .thenReturn(Arrays.asList(collected, cancelled));

        mockMvc.perform(get("/api/analytics/sell-through/" + sellerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.collectionRate").value(50.0))
                .andExpect(jsonPath("$.cancelRate").value(50.0));
    }
}
