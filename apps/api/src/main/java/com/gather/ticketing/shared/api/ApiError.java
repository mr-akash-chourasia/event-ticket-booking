package com.gather.ticketing.shared.api;

/** Stable, non-sensitive error response. */
public record ApiError(String code, String message, String requestId) { }
