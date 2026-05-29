const Analytics = require("../models/Analytics");
const Contact = require("../models/Contact");
const Project = require("../models/Project");

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

// @route POST /api/analytics/track — public
const trackEvent = async (req, res) => {
  const {
    eventType,
    path,
    projectId,
    projectTitle,
    visitorId,
    device,
    browser,
    source,
    referrer,
  } = req.body;

  if (!eventType || !visitorId) {
    res.status(400);
    throw new Error("eventType and visitorId are required");
  }

  await Analytics.create({
    eventType,
    path: path || "/",
    projectId: projectId || null,
    projectTitle: projectTitle || "",
    visitorId,
    device: device || "unknown",
    browser: browser || "unknown",
    source: source || "direct",
    referrer: referrer || "",
    userAgent: req.headers["user-agent"] || "",
    ip: req.ip || "",
  });

  res.status(201).json({ success: true });
};

// @route GET /api/analytics/dashboard — protected
const getDashboardAnalytics = async (req, res) => {
  const now = new Date();
  const todayStart = startOfDay(now);
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6);
  const monthStart = new Date(todayStart);
  monthStart.setDate(monthStart.getDate() - 29);

  const [
    totalVisits,
    uniqueVisitors,
    projectViews,
    contactRequests,
    messagesCount,
    totalProjects,
    featuredProjects,
    deviceStats,
    browserStats,
    sourceStats,
    topProjects,
    lastVisitors,
    dailyVisits,
    weeklyVisits,
    monthlyVisits,
  ] = await Promise.all([
    Analytics.countDocuments({ eventType: "page_view" }),
    Analytics.distinct("visitorId", { eventType: "page_view" }).then((a) => a.length),
    Analytics.countDocuments({ eventType: "project_view" }),
    Analytics.countDocuments({ eventType: "contact_request" }),
    Contact.countDocuments(),
    Project.countDocuments(),
    Project.countDocuments({ featured: true }),
    Analytics.aggregate([
      { $group: { _id: "$device", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Analytics.aggregate([
      { $group: { _id: "$browser", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Analytics.aggregate([
      { $group: { _id: "$source", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    Analytics.aggregate([
      { $match: { eventType: "project_view", projectTitle: { $ne: "" } } },
      { $group: { _id: "$projectTitle", count: { $sum: 1 }, projectId: { $first: "$projectId" } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Analytics.find({ eventType: "page_view" })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("visitorId device browser source createdAt path"),
    Analytics.aggregate([
      { $match: { eventType: "page_view", createdAt: { $gte: weekStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          visits: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Analytics.aggregate([
      { $match: { eventType: "page_view", createdAt: { $gte: weekStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          visits: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Analytics.aggregate([
      { $match: { eventType: "page_view", createdAt: { $gte: monthStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          visits: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const visitsToday = await Analytics.countDocuments({
    eventType: "page_view",
    createdAt: { $gte: todayStart },
  });

  res.status(200).json({
    success: true,
    data: {
      overview: {
        totalVisits,
        uniqueVisitors,
        projectViews,
        contactRequests,
        messagesCount,
        totalProjects,
        featuredProjects,
        visitsToday,
      },
      devices: deviceStats.map((d) => ({ name: d._id || "unknown", count: d.count })),
      browsers: browserStats.map((b) => ({ name: b._id || "unknown", count: b.count })),
      trafficSources: sourceStats.map((s) => ({ name: s._id || "direct", count: s.count })),
      topProjects: topProjects.map((p) => ({
        title: p._id,
        projectId: p.projectId,
        views: p.count,
      })),
      lastVisitors,
      charts: {
        daily: dailyVisits,
        weekly: weeklyVisits,
        monthly: monthlyVisits,
      },
    },
  });
};

module.exports = { trackEvent, getDashboardAnalytics };
