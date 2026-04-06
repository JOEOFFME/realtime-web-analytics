// Main dashboard loop
// Initializes charts and refreshes data every 10 seconds

const REFRESH_INTERVAL_MS = 10000;

async function refreshDashboard() {
  const [eventsPerMin, eventTypes, topPages, productActivity] = await Promise.all([
    fetchEventsPerMinute(),
    fetchEventTypeCounts(),
    fetchTopPages(),
    fetchProductActivity(),
  ]);

  // Update charts
  updateEventsPerMinChart(eventsPerMin);
  updateEventTypeChart(eventTypes);
  updateTopPagesChart(topPages);
  updateProductChart(productActivity);

  // Update metric cards
  const totalEvents = eventsPerMin.reduce((sum, d) => sum + (d.event_count || 0), 0);
  document.getElementById("total-events").textContent = totalEvents;

  const purchases = eventTypes.find(d => d.event_type === "purchase");
  document.getElementById("total-purchases").textContent = purchases ? purchases.count : 0;

  const cart = eventTypes.find(d => d.event_type === "add_to_cart");
  document.getElementById("total-cart").textContent = cart ? cart.count : 0;

  const errors = eventTypes.find(d => d.event_type === "error");
  document.getElementById("total-errors").textContent = errors ? errors.count : 0;

  // Update timestamp
  document.getElementById("last-updated").textContent =
    "Last updated: " + new Date().toLocaleTimeString();
}

// Boot
initCharts();
refreshDashboard();
setInterval(refreshDashboard, REFRESH_INTERVAL_MS);