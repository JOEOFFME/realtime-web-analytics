// This file fetches data from PostgreSQL via a small Python API
// For now we use mock data so the dashboard works without a server

const API_BASE = "http://localhost:8050";

async function fetchEventsPerMinute() {
  try {
    const res = await fetch(`${API_BASE}/events_per_minute`);
    return await res.json();
  } catch {
    // fallback mock data if API not running yet
    return [
      { window_start: "2026-04-04T03:00:00", event_count: 12 },
      { window_start: "2026-04-04T03:01:00", event_count: 19 },
      { window_start: "2026-04-04T03:02:00", event_count: 8  },
      { window_start: "2026-04-04T03:03:00", event_count: 25 },
      { window_start: "2026-04-04T03:04:00", event_count: 17 },
    ];
  }
}

async function fetchEventTypeCounts() {
  try {
    const res = await fetch(`${API_BASE}/event_type_counts`);
    return await res.json();
  } catch {
    return [
      { event_type: "page_view",     count: 45 },
      { event_type: "product_view",  count: 30 },
      { event_type: "add_to_cart",   count: 15 },
      { event_type: "purchase",      count: 8  },
      { event_type: "login_attempt", count: 12 },
      { event_type: "error",         count: 3  },
    ];
  }
}

async function fetchTopPages() {
  try {
    const res = await fetch(`${API_BASE}/top_pages`);
    return await res.json();
  } catch {
    return [
      { page: "/home",       visit_count: 40 },
      { page: "/products",   visit_count: 30 },
      { page: "/cart",       visit_count: 18 },
      { page: "/checkout",   visit_count: 10 },
      { page: "/login",      visit_count: 8  },
    ];
  }
}

async function fetchProductActivity() {
  try {
    const res = await fetch(`${API_BASE}/product_activity`);
    return await res.json();
  } catch {
    return [
      { product_id: "prod_001", revenue: 120.5 },
      { product_id: "prod_002", revenue: 95.0  },
      { product_id: "prod_003", revenue: 75.25 },
      { product_id: "prod_004", revenue: 60.0  },
      { product_id: "prod_005", revenue: 45.75 },
    ];
  }
}