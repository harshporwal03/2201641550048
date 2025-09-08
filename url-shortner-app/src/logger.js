/**
 * NOTE FOR STUDENT:
 * This is a placeholder for your logging middleware. You need to implement the API calls
 * for registration and authentication to get a real clientID, clientSecret, and authToken.
 * The `accessCode` 'sAWTuR' provided by you should be used for the one-time registration.
 *
 * For this example, the logger will just print to the console.
 * You must replace the placeholder logic with actual `fetch` calls to the test server.
 */

// --- PLACEHOLDER CREDENTIALS ---
// You MUST replace these with the actual credentials you get from the registration API call.
const CLIENT_ID = "e4e0efac-faef-497f-9792-8b6da2a2eddd";
const CLIENT_SECRET = "EtbsnuKwxrHePfzq";

const API_BASE_URL = "http://20.244.56.144/evaluation-service";

// In-memory store for the auth token to avoid re-authenticating on every log.
let authToken = null;

/**
 * Authenticates with the test server to get a bearer token.
 * In a real app, you would also handle token expiration and renewal.
 */
async function getAuthToken() {
  if (authToken) {
    return authToken;
  }

  // This is where you would make the POST request to the /auth endpoint
  const authUrl = `${API_BASE_URL}/auth`;
  console.log(`Authenticating to get token from ${authUrl}`);

  try {
    const response = await fetch(authUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        clientID: CLIENT_ID,
        clientSecret: CLIENT_SECRET,
        // Add any other required fields like 'email', 'name', 'rollNo' as per the docs
      }),
    });

    if (!response.ok) {
      throw new Error(`Authentication failed with status: ${response.status}`);
    }

    const data = await response.json();
    authToken = data.access_token; // Assuming the token is in 'access_token'
    console.log("Successfully obtained auth token.");
    return authToken;
  } catch (error) {
    console.error("Error getting auth token:", error);
    // Fallback to prevent app crash
    return null;
  }
}

/**
 * A reusable function that makes an API call to the Test Server to log a message.
 * @param {string} level - The severity level of the log (e.g., 'info', 'error', 'warn').
 * @param {string} message - The main log message.
 * @param {Object} [details={}] - An object containing additional contextual data.
 * Example: { stack: 'frontend', package: 'ShortenerForm', ... }
 */
export async function Log(level, message, details = {}) {
  // In a real implementation, you would get the token first
  // const token = await getAuthToken();
  // if (!token) {
  //     console.error("Cannot send log: No auth token.");
  //     return;
  // }

  const logPayload = {
    level,
    message,
    ...details,
    timestamp: new Date().toISOString(),
  };

  // For now, we will just log to the browser console.
  // Replace this with your actual fetch call to the logging API.
  switch (level.toLowerCase()) {
    case "error":
      console.error("[LOG]", logPayload);
      break;
    case "warn":
      console.warn("[LOG]", logPayload);
      break;
    default:
      console.info("[LOG]", logPayload);
      break;
  }

  /*
    // --- EXAMPLE OF REAL API CALL ---
    try {
        const response = await fetch(`${API_BASE_URL}/log`, { // Assuming '/log' is the endpoint
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(logPayload),
        });

        if (!response.ok) {
            console.error(`Log API call failed with status: ${response.status}`);
        }
    } catch (error) {
        console.error('Error sending log to API:', error);
    }
    */
}
