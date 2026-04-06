import { trackEvent } from "./events.js";

document.addEventListener("DOMContentLoaded", async () => {
  await trackEvent({
    eventType: "page_view",
    page: "/purchase-success"
  });
});