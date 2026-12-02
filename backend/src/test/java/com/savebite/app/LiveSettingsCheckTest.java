package com.savebite.app;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import static org.assertj.core.api.Assertions.assertThat;

class LiveSettingsCheckTest {

    private static final String SECRET = "jwt.secret=a-long-random-value-that-is-not-in-the-code";
    private static final String PASSWORD = "admin.password=my-own-admin-password";

    private final ApplicationContextRunner live = new ApplicationContextRunner()
            .withUserConfiguration(LiveSettingsCheck.class)
            .withPropertyValues("demo.data=false");

    @Test
    void startsWithRealSecrets() {
        live.withPropertyValues(SECRET, PASSWORD).run(context -> assertThat(context).hasNotFailed());
    }

    @Test
    void refusesThePublishedDefaults() {
        live.withPropertyValues("jwt.secret=" + LiveSettingsCheck.DEFAULT_JWT_SECRET, PASSWORD)
                .run(context -> assertThat(context).getFailure().hasStackTraceContaining("Set JWT_SECRET"));
        live.withPropertyValues(SECRET, "admin.password=" + LiveSettingsCheck.DEFAULT_ADMIN_PASSWORD)
                .run(context -> assertThat(context).getFailure().hasStackTraceContaining("Set ADMIN_PASSWORD"));
        live.withPropertyValues(SECRET, "admin.password=short")
                .run(context -> assertThat(context).getFailure().hasStackTraceContaining("Set ADMIN_PASSWORD"));
    }

    @Test
    void isSkippedForDemoUse() {
        new ApplicationContextRunner().withUserConfiguration(LiveSettingsCheck.class)
                .withPropertyValues("demo.data=true")
                .run(context -> assertThat(context).doesNotHaveBean(LiveSettingsCheck.class));
    }
}
