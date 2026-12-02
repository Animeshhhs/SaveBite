package com.savebite.app;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

// Optional food photo on a bundle. Anyone can view it; only the bundle's seller can change it.
@RestController
@RequestMapping("/api/bundles/{id}/photo")
public class BundlePhotoController {

    private static final int MAX_SIDE = 4000;

    private final BundlePostingRepository bundleRepo;
    private final BundlePhotoRepository photoRepo;

    public BundlePhotoController(BundlePostingRepository bundleRepo, BundlePhotoRepository photoRepo) {
        this.bundleRepo = bundleRepo;
        this.photoRepo = photoRepo;
    }

    // The website adds ?v=<photoUpdatedAt>, so a long cache never shows an old photo
    @GetMapping
    public ResponseEntity<byte[]> view(@PathVariable UUID id) {
        return photoRepo.findById(id)
                .map(photo -> ResponseEntity.ok()
                        .contentType(MediaType.IMAGE_JPEG)
                        .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic())
                        .body(photo.getImage()))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping(consumes = MediaType.IMAGE_JPEG_VALUE)
    @Transactional
    public ResponseEntity<?> upload(@PathVariable UUID id, HttpServletRequest request) throws IOException {
        var bundle = bundleRepo.findById(id).orElse(null);
        if (bundle == null) return ResponseEntity.notFound().build();
        if (!isOwner(bundle)) return ResponseEntity.status(403).body("Not your bundle");

        // Read one byte past the limit at most, whatever size the client claims
        byte[] image = request.getInputStream().readNBytes(BundlePhoto.MAX_BYTES + 1);
        if (image.length > BundlePhoto.MAX_BYTES) return ResponseEntity.status(413).body("Photo is too large");
        if (!isJpeg(image)) return ResponseEntity.badRequest().body("Photo must be a JPEG image");

        photoRepo.save(new BundlePhoto(id, image));
        bundle.setPhotoUpdatedAt(Instant.now().truncatedTo(ChronoUnit.MILLIS));
        return ResponseEntity.ok(bundleRepo.save(bundle));
    }

    @DeleteMapping
    @Transactional
    public ResponseEntity<?> remove(@PathVariable UUID id) {
        var bundle = bundleRepo.findById(id).orElse(null);
        if (bundle == null) return ResponseEntity.notFound().build();
        if (!isOwner(bundle)) return ResponseEntity.status(403).body("Not your bundle");

        photoRepo.findById(id).ifPresent(photoRepo::delete);
        bundle.setPhotoUpdatedAt(null);
        return ResponseEntity.ok(bundleRepo.save(bundle));
    }

    private boolean isOwner(BundlePosting bundle) {
        UUID userId = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return bundle.getSeller().getUser().getUserId().equals(userId);
    }

    // Checks the content itself, since the Content-Type header can say anything
    private static boolean isJpeg(byte[] image) {
        ImageReader reader = ImageIO.getImageReadersByFormatName("jpeg").next();
        try (var in = new MemoryCacheImageInputStream(new ByteArrayInputStream(image))) {
            if (!reader.getOriginatingProvider().canDecodeInput(in)) return false;
            reader.setInput(in);
            int width = reader.getWidth(0);
            int height = reader.getHeight(0);
            return width > 0 && height > 0 && width <= MAX_SIDE && height <= MAX_SIDE;
        } catch (IOException | RuntimeException e) {
            return false;
        } finally {
            reader.dispose();
        }
    }
}
