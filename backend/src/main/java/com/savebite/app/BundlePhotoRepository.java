package com.savebite.app;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface BundlePhotoRepository extends JpaRepository<BundlePhoto, UUID> {
}
