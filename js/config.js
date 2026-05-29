/**
 * Portfolio API configuration (local + production)
 */
const PORTFOLIO_CONFIG = (() => {
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  const API_URL =
    window.PORTFOLIO_API_URL ||
    (isLocal ? "http://localhost:5000" : "https://portfolio-api.onrender.com");

  return { API_URL };
})();

window.PORTFOLIO_CONFIG = PORTFOLIO_CONFIG;
