import { postEvent } from "./api.js";

function getOrCreateUserId() {
  let userId = localStorage.getItem("smartshop_user_id");

  if (!userId) {
    userId = `user_${Math.floor(Math.random() * 10000)}`;
    localStorage.setItem("smartshop_user_id", userId);
  }

  return userId;
}

function getOrCreateSessionId() {
  let sessionId = sessionStorage.getItem("smartshop_session_id");

  if (!sessionId) {
    sessionId = `sess_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    sessionStorage.setItem("smartshop_session_id", sessionId);
  }

  return sessionId;
}

function detectDevice() {
  const ua = navigator.userAgent.toLowerCase();

  if (/mobile|android|iphone/.test(ua)) {
    return "mobile";
  }

  if (/tablet|ipad/.test(ua)) {
    return "tablet";
  }

  return "desktop";
}

export async function trackEvent({
  eventType,
  page,
  productId = null,
  category = null,
  price = null
}) {
  const payload = {
    event_type: eventType,
    page,
    user_id: getOrCreateUserId(),
    session_id: getOrCreateSessionId(),
    product_id: productId,
    category,
    price,
    device: detectDevice()
  };

  try {
    const result = await postEvent(payload);
    console.log("Event tracked:", result);
    return result;
  } catch (error) {
    console.error("Failed to track event:", error.message);
    return null;
  }
}