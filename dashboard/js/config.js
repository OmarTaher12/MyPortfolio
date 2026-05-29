/**
 * API configuration — works locally and on Netlify
 */
const CONFIG = (() => {
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  const API_URL =
    window.PORTFOLIO_API_URL ||
    (isLocal ? "http://localhost:5000" : "https://portfolio-api.onrender.com");

  return {
    API_URL,
    TOKEN_KEY: "portfolio_admin_token",
    ADMIN_KEY: "portfolio_admin_user",
  };
})();

window.CONFIG = CONFIG;
