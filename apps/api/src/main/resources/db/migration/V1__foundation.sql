-- Baseline marker. Identity and business tables belong to later phases.
CREATE TABLE schema_baseline (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO schema_baseline (id) VALUES (1);
