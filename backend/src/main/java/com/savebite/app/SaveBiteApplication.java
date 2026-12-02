package com.savebite.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.TimeZone;

@SpringBootApplication
@EnableScheduling
public class SaveBiteApplication {
    public static void main(String[] args) {
        // "Today" and pickup times mean India, wherever the server is hosted
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Kolkata"));
        SpringApplication.run(SaveBiteApplication.class, args);
    }
}
