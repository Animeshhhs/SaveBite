package com.savebite.app;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.time.Instant;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class BundlePhotoControllerTest {

    @Autowired private MockMvc mockMvc;
    private final ObjectMapper mapper = new ObjectMapper();

    private String owner;
    private String otherSeller;
    private String photoUrl;
    private String bundleUrl;

    @BeforeEach
    void setUp() throws Exception {
        owner = register("photo-owner@savebite.test");
        otherSeller = register("photo-other@savebite.test");
        String body = mapper.writeValueAsString(Map.of(
                "title", "Samosa box", "priceCents", 10000, "quantityTotal", 3,
                "pickupStartAt", Instant.now().plusSeconds(3600).toString(),
                "pickupEndAt", Instant.now().plusSeconds(7200).toString()));
        String created = mockMvc.perform(post("/api/bundles").header("Authorization", owner)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.photoUpdatedAt").value(nullValue()))
                .andReturn().getResponse().getContentAsString();
        bundleUrl = "/api/bundles/" + mapper.readTree(created).get("postingId").asText();
        photoUrl = bundleUrl + "/photo";
    }

    private String register(String email) throws Exception {
        String body = mapper.writeValueAsString(Map.of(
                "email", email, "password", "password123", "role", "SELLER",
                "businessName", email, "location", "Patna"));
        JsonNode json = mapper.readTree(mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        return "Bearer " + json.get("token").asText();
    }

    private static byte[] image(String format, int width, int height) throws Exception {
        var out = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB), format, out);
        return out.toByteArray();
    }

    @Test
    void ownerUploadsAndAnyoneCanView() throws Exception {
        byte[] jpeg = image("jpeg", 40, 30);
        mockMvc.perform(put(photoUrl).header("Authorization", owner).contentType(MediaType.IMAGE_JPEG).content(jpeg))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.photoUpdatedAt").isNotEmpty());

        mockMvc.perform(get(photoUrl))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_JPEG))
                .andExpect(header().string("Cache-Control", containsString("public")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(content().bytes(jpeg));
    }

    @Test
    void ownerReplacesAndRemoves() throws Exception {
        byte[] second = image("jpeg", 50, 50);
        for (byte[] jpeg : new byte[][] { image("jpeg", 40, 30), second }) {
            mockMvc.perform(put(photoUrl).header("Authorization", owner).contentType(MediaType.IMAGE_JPEG).content(jpeg))
                    .andExpect(status().isOk());
        }
        mockMvc.perform(get(photoUrl)).andExpect(content().bytes(second));

        mockMvc.perform(delete(photoUrl).header("Authorization", owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.photoUpdatedAt").value(nullValue()));
        mockMvc.perform(get(photoUrl)).andExpect(status().isNotFound());
    }

    @Test
    void othersCannotChangeIt() throws Exception {
        byte[] jpeg = image("jpeg", 40, 30);
        mockMvc.perform(put(photoUrl).contentType(MediaType.IMAGE_JPEG).content(jpeg))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(put(photoUrl).header("Authorization", otherSeller).contentType(MediaType.IMAGE_JPEG).content(jpeg))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete(photoUrl).header("Authorization", otherSeller))
                .andExpect(status().isForbidden());
        mockMvc.perform(get(photoUrl)).andExpect(status().isNotFound());
    }

    @Test
    void rejectsFilesThatAreNotSmallJpegs() throws Exception {
        byte[][] bad = { "<script>alert(1)</script>".getBytes(), new byte[0], image("png", 20, 20), image("jpeg", 4001, 1) };
        for (byte[] file : bad) {
            mockMvc.perform(put(photoUrl).header("Authorization", owner).contentType(MediaType.IMAGE_JPEG).content(file))
                    .andExpect(status().isBadRequest());
        }
        mockMvc.perform(put(photoUrl).header("Authorization", owner).contentType(MediaType.IMAGE_JPEG)
                        .content(new byte[BundlePhoto.MAX_BYTES + 1]))
                .andExpect(status().isPayloadTooLarge());
        mockMvc.perform(get(bundleUrl)).andExpect(jsonPath("$.photoUpdatedAt").value(nullValue()));
    }
}
