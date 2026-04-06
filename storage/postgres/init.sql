-- Create database user permissions
GRANT ALL PRIVILEGES ON DATABASE analytics TO analytics_user;

-- Create tables
CREATE TABLE IF NOT EXISTS events_per_minute (
    window_start  TIMESTAMP NOT NULL,
    window_end    TIMESTAMP NOT NULL,
    event_count   BIGINT
);

CREATE TABLE IF NOT EXISTS event_type_counts (
    window_start  TIMESTAMP NOT NULL,
    window_end    TIMESTAMP NOT NULL,
    event_type    VARCHAR(50),
    count         BIGINT
);

CREATE TABLE IF NOT EXISTS top_pages (
    window_start  TIMESTAMP NOT NULL,
    window_end    TIMESTAMP NOT NULL,
    page          VARCHAR(255),
    visit_count   BIGINT
);

CREATE TABLE IF NOT EXISTS product_activity (
    window_start  TIMESTAMP NOT NULL,
    window_end    TIMESTAMP NOT NULL,
    product_id    VARCHAR(100),
    category      VARCHAR(100),
    total_events  BIGINT,
    revenue       DOUBLE PRECISION
);