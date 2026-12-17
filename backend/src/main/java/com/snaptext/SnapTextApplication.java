package com.snaptext;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the SnapText Spring Boot OCR backend.
 */
@SpringBootApplication
public class SnapTextApplication {

    public static void main(String[] args) {
        SpringApplication.run(SnapTextApplication.class, args);
    }
}
