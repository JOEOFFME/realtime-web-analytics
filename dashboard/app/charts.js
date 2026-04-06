let eventsPerMinChart;
let eventTypeChart;
let topPagesChart;
let productChart;

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: "#ccc", font: { size: 12 } } }
  },
  scales: {
    x: { ticks: { color: "#888" }, grid: { color: "#2a2d3e" } },
    y: { ticks: { color: "#888" }, grid: { color: "#2a2d3e" } }
  }
};

function initCharts() {
  // Chart 1: Events per minute (line)
  eventsPerMinChart = new Chart(
    document.getElementById("eventsPerMinChart"),
    {
      type: "line",
      data: { labels: [], datasets: [{
        label: "Events",
        data: [],
        borderColor: "#4f8ef7",
        backgroundColor: "rgba(79,142,247,0.15)",
        fill: true,
        tension: 0.4
      }]},
      options: chartDefaults
    }
  );

  // Chart 2: Event type distribution (doughnut)
  eventTypeChart = new Chart(
    document.getElementById("eventTypeChart"),
    {
      type: "doughnut",
      data: { labels: [], datasets: [{
        data: [],
        backgroundColor: [
          "#4f8ef7","#f7874f","#4ff7a0",
          "#f7f04f","#c44ff7","#f74f4f"
        ]
      }]},
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: "#ccc", font: { size: 12 } } }
        }
      }
    }
  );

  // Chart 3: Top pages (horizontal bar)
  topPagesChart = new Chart(
    document.getElementById("topPagesChart"),
    {
      type: "bar",
      data: { labels: [], datasets: [{
        label: "Visits",
        data: [],
        backgroundColor: "#4ff7a0"
      }]},
      options: {
        ...chartDefaults,
        indexAxis: "y"
      }
    }
  );

  // Chart 4: Product revenue (bar)
  productChart = new Chart(
    document.getElementById("productChart"),
    {
      type: "bar",
      data: { labels: [], datasets: [{
        label: "Revenue ($)",
        data: [],
        backgroundColor: "#f7874f"
      }]},
      options: chartDefaults
    }
  );
}

function updateEventsPerMinChart(data) {
  eventsPerMinChart.data.labels = data.map(d =>
    new Date(d.window_start).toLocaleTimeString()
  );
  eventsPerMinChart.data.datasets[0].data = data.map(d => d.event_count);
  eventsPerMinChart.update();
}

function updateEventTypeChart(data) {
  eventTypeChart.data.labels = data.map(d => d.event_type);
  eventTypeChart.data.datasets[0].data = data.map(d => d.count);
  eventTypeChart.update();
}

function updateTopPagesChart(data) {
  topPagesChart.data.labels = data.map(d => d.page);
  topPagesChart.data.datasets[0].data = data.map(d => d.visit_count);
  topPagesChart.update();
}

function updateProductChart(data) {
  productChart.data.labels = data.map(d => d.product_id);
  productChart.data.datasets[0].data = data.map(d => d.revenue);
  productChart.update();
}