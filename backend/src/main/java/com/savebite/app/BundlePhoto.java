package com.savebite.app;

import jakarta.persistence.*;
import java.util.UUID;

// JPEG photo of a bundle, shared key with bundle_posting
@Entity
@Table(name = "bundle_photo")
public class BundlePhoto {

    public static final int MAX_BYTES = 1_000_000;

    @Id
    private UUID postingId;

    @Column(nullable = false, length = MAX_BYTES)
    private byte[] image;

    public BundlePhoto() {}

    public BundlePhoto(UUID postingId, byte[] image) {
        this.postingId = postingId;
        this.image = image;
    }

    public UUID getPostingId() { return postingId; }
    public byte[] getImage() { return image; }
}
