package com.gather.ticketing.shared.api;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Assigns an internal request ID for response correlation and logging. */
@Component
public class RequestIdFilter extends OncePerRequestFilter {
    /** Request attribute storing the generated ID. */
    public static final String ATTRIBUTE = "requestId";

    /** Adds and removes request correlation data. @param request inbound request @param response outbound response @param chain filter chain @throws ServletException servlet failure @throws IOException I/O failure */
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String id = UUID.randomUUID().toString();
        request.setAttribute(ATTRIBUTE, id);
        response.setHeader("X-Request-Id", id);
        try (MDC.MDCCloseable ignored = MDC.putCloseable(ATTRIBUTE, id)) {
            chain.doFilter(request, response);
        }
    }
}
