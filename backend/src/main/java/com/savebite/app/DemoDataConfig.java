package com.savebite.app;

import org.flywaydb.core.api.Location;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.flyway.FlywayConfigurationCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Arrays;
import java.util.stream.Stream;

// DEMO_DATA=true adds the demo accounts and bundles. Leave it off on a live site.
@Configuration
public class DemoDataConfig {

    @Bean
    FlywayConfigurationCustomizer demoData(@Value("${demo.data:false}") boolean demoData) {
        return flyway -> {
            if (!demoData) return;
            flyway.locations(Stream.concat(
                    Arrays.stream(flyway.getLocations()),
                    Stream.of(new Location("classpath:db/demo"))
            ).toArray(Location[]::new));
        };
    }
}
