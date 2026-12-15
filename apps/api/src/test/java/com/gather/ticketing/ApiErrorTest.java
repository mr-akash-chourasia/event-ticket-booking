package com.gather.ticketing;

import com.gather.ticketing.shared.api.ApiError;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

/** Fast test for the stable error contract. */
class ApiErrorTest {
    /** Keeps the public code independent from internal exception text. */
    @Test
    void exposesStableFields() {
        ApiError error = new ApiError("VALIDATION_ERROR", "Invalid request", "request-1");
        assertEquals("VALIDATION_ERROR", error.code());
        assertEquals("request-1", error.requestId());
    }
}
