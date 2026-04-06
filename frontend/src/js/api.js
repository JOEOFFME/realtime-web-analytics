const API_BASE_URL = "http://127.0.0.1:8000";

export async function postEvent(payload) {
  const response = await fetch(`${API_BASE_URL}/track`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API error ${response.status}: ${errorText}`);
  }

  return response.json();
}