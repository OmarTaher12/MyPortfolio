/**
 * Portfolio analytics tracking
 */
const AnalyticsTracker = (() => {
  const VISITOR_KEY = "portfolio_visitor_id";

  const getVisitorId = () => {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = `v_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  };

  const getDevice = () => {
    const ua = navigator.userAgent;
    if (/tablet|ipad/i.test(ua)) return "tablet";
    if (/mobile|iphone|android/i.test(ua)) return "mobile";
    return "desktop";
  };

  const getBrowser = () => {
    const ua = navigator.userAgent;
    if (ua.includes("Firefox")) return "Firefox";
    if (ua.includes("Edg")) return "Edge";
    if (ua.includes("Chrome")) return "Chrome";
    if (ua.includes("Safari")) return "Safari";
    return "Other";
  };

  const getSource = () => {
    const params = new URLSearchParams(window.location.search);
    const utm = params.get("utm_source");
    if (utm) return utm;
    const ref = document.referrer;
    if (!ref) return "direct";
    try {
      return new URL(ref).hostname;
    } catch {
      return "referral";
    }
  };

  const track = async (payload) => {
    try {
      await fetch(`${PORTFOLIO_CONFIG.API_URL}/api/analytics/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId: getVisitorId(),
          device: getDevice(),
          browser: getBrowser(),
          source: getSource(),
          referrer: document.referrer || "",
          ...payload,
        }),
      });
    } catch (err) {
      console.warn("Analytics track failed:", err.message);
    }
  };

  const trackPageView = () => {
    track({ eventType: "page_view", path: window.location.pathname || "/" });
  };

  const trackProjectView = (project) => {
    track({
      eventType: "project_view",
      path: "/projects",
      projectId: project._id,
      projectTitle: project.title,
    });
  };

  return { trackPageView, trackProjectView, getVisitorId, getDevice, getBrowser, getSource };
})();

window.AnalyticsTracker = AnalyticsTracker;
