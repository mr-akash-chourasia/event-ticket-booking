package com.gather.ticketing;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/** Entry point for the ticketing modular monolith. */
@SpringBootApplication
public class TicketingApplication {
    /** Starts the API process. @param args command-line arguments */
    public static void main(String[] args) {
        SpringApplication.run(TicketingApplication.class, args);
    }
}
