// ============================================================
// DEMO DATA — All data here is for frontend prototype only.
// No real AI/ML models are trained. No real backend connected.
// ============================================================

export const DEMO_USERS = [
  { id: "U001", name: "Aisha Rahman", email: "citizen@demo.com", password: "demo1234", role: "citizen", phone: "+60-12-345-6789", address: "12 Jalan Merdeka, Kuala Lumpur" },
  { id: "U002", name: "Officer Hafiz", email: "officer@demo.com", password: "demo1234", role: "officer", phone: "+60-11-222-3333", address: "City Hall, Kuala Lumpur", department: "Roads & Infrastructure" },
  { id: "U003", name: "Rajan Kumar", email: "worker@demo.com", password: "demo1234", role: "fieldworker", phone: "+60-16-777-8888", address: "Field Office, Petaling Jaya" },
  { id: "U004", name: "Admin Siti", email: "admin@demo.com", password: "demo1234", role: "admin", phone: "+60-3-8888-9999", address: "Municipal HQ, Kuala Lumpur" },
];

export const CATEGORIES = ["Roads", "Drainage", "Garbage", "Water Supply", "Streetlights", "Public Health", "Other"];

export const DEPARTMENTS = {
  Roads: "Roads & Infrastructure",
  Drainage: "Drainage & Flood Control",
  Garbage: "Waste Management",
  "Water Supply": "Water & Utilities",
  Streetlights: "Electrical & Lighting",
  "Public Health": "Health & Sanitation",
  Other: "General Services",
};

export const DEMO_COMPLAINTS = [
  {
    id: "CP-2024-001", title: "Large pothole on Jalan Ampang", description: "A large pothole approximately 60cm wide has formed on Jalan Ampang near the traffic light junction. It is causing damage to vehicles and is a safety hazard.", category: "Roads", department: "Roads & Infrastructure",
    status: "In Progress", priority: "High", scpiScore: 78, civicTrust: "Verified",
    citizenId: "U001", citizenName: "Aisha Rahman", date: "2024-11-10", lat: 3.1569, lng: 101.7123,
    image: null, location: "Jalan Ampang, KL", timeline: [
      { date: "2024-11-10", event: "Complaint Submitted", note: "Received and logged." },
      { date: "2024-11-10", event: "AI Analysis Complete", note: "[DEMO] Category: Roads, Severity: High" },
      { date: "2024-11-11", event: "CivicTrust Assessment", note: "[DEMO] Status: Verified" },
      { date: "2024-11-11", event: "Department Assigned", note: "Routed to Roads & Infrastructure" },
      { date: "2024-11-12", event: "In Progress", note: "Field team dispatched." },
    ]
  },
  {
    id: "CP-2024-002", title: "Blocked drainage causing flooding", description: "The drainage canal near Taman Desa is completely blocked with debris. Heavy rain causes flooding on the road every time.", category: "Drainage", department: "Drainage & Flood Control",
    status: "Submitted", priority: "Critical", scpiScore: 91, civicTrust: "Verified",
    citizenId: "U001", citizenName: "Aisha Rahman", date: "2024-11-12", lat: 3.1012, lng: 101.6789,
    image: null, location: "Taman Desa, KL", timeline: [
      { date: "2024-11-12", event: "Complaint Submitted", note: "Received and logged." },
      { date: "2024-11-12", event: "AI Analysis Complete", note: "[DEMO] Category: Drainage, Severity: Critical" },
    ]
  },
  {
    id: "CP-2024-003", title: "Uncollected garbage for 2 weeks", description: "Garbage bins at Lorong Utama have not been collected for over two weeks. The area smells and attracts pests.", category: "Garbage", department: "Waste Management",
    status: "Resolved", priority: "Medium", scpiScore: 55, civicTrust: "Verified",
    citizenId: "U001", citizenName: "Aisha Rahman", date: "2024-11-01", lat: 3.1234, lng: 101.6543,
    image: null, location: "Lorong Utama, PJ", timeline: [
      { date: "2024-11-01", event: "Complaint Submitted", note: "Received and logged." },
      { date: "2024-11-01", event: "AI Analysis Complete", note: "[DEMO] Category: Garbage, Severity: Medium" },
      { date: "2024-11-02", event: "Department Assigned", note: "Routed to Waste Management" },
      { date: "2024-11-05", event: "In Progress", note: "Collection team scheduled." },
      { date: "2024-11-07", event: "Resolved", note: "Garbage collected and area cleaned." },
    ]
  },
  {
    id: "CP-2024-004", title: "No water supply for 3 days", description: "Residents of Block C, Taman Melati have had no water supply for 3 consecutive days. No prior notice was given.", category: "Water Supply", department: "Water & Utilities",
    status: "In Progress", priority: "Critical", scpiScore: 88, civicTrust: "Needs Verification",
    citizenId: "U001", citizenName: "Aisha Rahman", date: "2024-11-13", lat: 3.2100, lng: 101.7300,
    image: null, location: "Taman Melati, KL", timeline: [
      { date: "2024-11-13", event: "Complaint Submitted", note: "Received and logged." },
      { date: "2024-11-13", event: "AI Analysis Complete", note: "[DEMO] Category: Water Supply, Severity: Critical" },
      { date: "2024-11-13", event: "CivicTrust Assessment", note: "[DEMO] Status: Needs Verification — multiple reports from same area" },
      { date: "2024-11-14", event: "In Progress", note: "Utility team investigating." },
    ]
  },
  {
    id: "CP-2024-005", title: "Broken streetlight near school", description: "The streetlight at the pedestrian crossing near SK Taman Jaya has been broken for a week. Children crossing at night are at risk.", category: "Streetlights", department: "Electrical & Lighting",
    status: "Department Assigned", priority: "High", scpiScore: 72, civicTrust: "Verified",
    citizenId: "U001", citizenName: "Aisha Rahman", date: "2024-11-08", lat: 3.0890, lng: 101.6200,
    image: null, location: "Taman Jaya, PJ", timeline: [
      { date: "2024-11-08", event: "Complaint Submitted", note: "Received and logged." },
      { date: "2024-11-08", event: "AI Analysis Complete", note: "[DEMO] Category: Streetlights, Severity: High" },
      { date: "2024-11-09", event: "Department Assigned", note: "Routed to Electrical & Lighting" },
    ]
  },
  {
    id: "CP-2024-006", title: "Illegal dumping near river", description: "Construction waste has been illegally dumped near the Klang River bank. This is an environmental hazard.", category: "Public Health", department: "Health & Sanitation",
    status: "Submitted", priority: "High", scpiScore: 69, civicTrust: "Suspicious",
    citizenId: "U001", citizenName: "Aisha Rahman", date: "2024-11-14", lat: 3.1450, lng: 101.6900,
    image: null, location: "Klang River Bank, KL", timeline: [
      { date: "2024-11-14", event: "Complaint Submitted", note: "Received and logged." },
      { date: "2024-11-14", event: "AI Analysis Complete", note: "[DEMO] Category: Public Health, Severity: High" },
      { date: "2024-11-14", event: "CivicTrust Assessment", note: "[DEMO] Status: Suspicious — GPS coordinates inconsistent with described location" },
    ]
  },
  {
    id: "CP-2024-007", title: "Road crack on main highway", description: "A significant crack has appeared on the main highway near exit 12. It spans about 3 meters and is widening.", category: "Roads", department: "Roads & Infrastructure",
    status: "Resolved", priority: "Critical", scpiScore: 95, civicTrust: "Verified",
    citizenId: "U001", citizenName: "Aisha Rahman", date: "2024-10-28", lat: 3.1800, lng: 101.7500,
    image: null, location: "Highway Exit 12, KL", timeline: [
      { date: "2024-10-28", event: "Complaint Submitted", note: "Received and logged." },
      { date: "2024-10-28", event: "AI Analysis Complete", note: "[DEMO] Category: Roads, Severity: Critical" },
      { date: "2024-10-29", event: "Department Assigned", note: "Routed to Roads & Infrastructure" },
      { date: "2024-10-30", event: "In Progress", note: "Emergency repair team deployed." },
      { date: "2024-11-02", event: "Resolved", note: "Road repaired and resurfaced." },
    ]
  },
  {
    id: "CP-2024-008", title: "Mosquito breeding in stagnant water", description: "Stagnant water has accumulated in an abandoned lot on Jalan Damai. Mosquito breeding is a dengue risk.", category: "Public Health", department: "Health & Sanitation",
    status: "In Progress", priority: "Medium", scpiScore: 61, civicTrust: "Verified",
    citizenId: "U001", citizenName: "Aisha Rahman", date: "2024-11-09", lat: 3.1300, lng: 101.6700,
    image: null, location: "Jalan Damai, KL", timeline: [
      { date: "2024-11-09", event: "Complaint Submitted", note: "Received and logged." },
      { date: "2024-11-09", event: "AI Analysis Complete", note: "[DEMO] Category: Public Health, Severity: Medium" },
      { date: "2024-11-10", event: "Department Assigned", note: "Routed to Health & Sanitation" },
      { date: "2024-11-11", event: "In Progress", note: "Fogging team scheduled." },
    ]
  },
];

export const DEMO_TASKS = [
  { id: "T-001", complaintId: "CP-2024-001", title: "Repair pothole on Jalan Ampang", description: "Fill and resurface the 60cm pothole at Jalan Ampang junction.", location: "Jalan Ampang, KL", priority: "High", assignedDate: "2024-11-12", status: "In Progress", workerId: "U003" },
  { id: "T-002", complaintId: "CP-2024-005", title: "Replace broken streetlight", description: "Replace the faulty streetlight at SK Taman Jaya pedestrian crossing.", location: "Taman Jaya, PJ", priority: "High", assignedDate: "2024-11-09", status: "Assigned", workerId: "U003" },
  { id: "T-003", complaintId: "CP-2024-008", title: "Mosquito fogging at Jalan Damai", description: "Conduct fogging and drain the stagnant water at abandoned lot.", location: "Jalan Damai, KL", priority: "Medium", assignedDate: "2024-11-11", status: "Assigned", workerId: "U003" },
  { id: "T-004", complaintId: "CP-2024-007", title: "Highway crack repair", description: "Emergency repair of 3-meter road crack near exit 12.", location: "Highway Exit 12, KL", priority: "Critical", assignedDate: "2024-10-30", status: "Completed", workerId: "U003" },
  { id: "T-005", complaintId: "CP-2024-003", title: "Garbage collection at Lorong Utama", description: "Clear all uncollected garbage bins and sanitize the area.", location: "Lorong Utama, PJ", priority: "Medium", assignedDate: "2024-11-05", status: "Completed", workerId: "U003" },
];

export const DEMO_NOTIFICATIONS = [
  { id: "N001", message: "Your complaint CP-2024-004 is now In Progress.", time: "2 hours ago", read: false, type: "update" },
  { id: "N002", message: "CP-2024-003 has been Resolved. Thank you for reporting!", time: "3 days ago", read: false, type: "resolved" },
  { id: "N003", message: "CP-2024-005 has been assigned to Electrical & Lighting department.", time: "5 days ago", read: true, type: "assigned" },
  { id: "N004", message: "New complaint CP-2024-006 requires CivicTrust review.", time: "1 hour ago", read: false, type: "alert" },
];

export const DEMO_AUDIT_LOGS = [
  { id: "AL001", timestamp: "2024-11-14 14:32:11", user: "Officer Hafiz", action: "Status Update", module: "Complaints", description: "Updated CP-2024-004 status to In Progress" },
  { id: "AL002", timestamp: "2024-11-14 13:15:44", user: "Admin Siti", action: "User Role Change", module: "Users", description: "Changed Rajan Kumar role to Field Worker" },
  { id: "AL003", timestamp: "2024-11-14 11:02:30", user: "System", action: "AI Analysis", module: "AI Engine", description: "[DEMO] Auto-classified CP-2024-006 as Public Health" },
  { id: "AL004", timestamp: "2024-11-13 16:45:00", user: "Officer Hafiz", action: "CivicTrust Review", module: "CivicTrust", description: "Marked CP-2024-004 as Needs Verification" },
  { id: "AL005", timestamp: "2024-11-13 09:20:15", user: "Rajan Kumar", action: "Task Accepted", module: "Field Tasks", description: "Accepted task T-001 for CP-2024-001" },
  { id: "AL006", timestamp: "2024-11-12 17:00:00", user: "Admin Siti", action: "Department Created", module: "Departments", description: "Added new sub-department: Flood Response Unit" },
  { id: "AL007", timestamp: "2024-11-11 10:30:22", user: "System", action: "Duplicate Detection", module: "AI Engine", description: "[DEMO] No duplicates found for CP-2024-005" },
  { id: "AL008", timestamp: "2024-11-10 08:15:00", user: "Aisha Rahman", action: "Complaint Submitted", module: "Complaints", description: "Submitted new complaint CP-2024-001" },
];

export const CHART_MONTHLY = [
  { month: "Jun", complaints: 42 }, { month: "Jul", complaints: 58 }, { month: "Aug", complaints: 51 },
  { month: "Sep", complaints: 67 }, { month: "Oct", complaints: 73 }, { month: "Nov", complaints: 61 },
];

export const CHART_CATEGORY = [
  { category: "Roads", count: 28 }, { category: "Drainage", count: 19 }, { category: "Garbage", count: 35 },
  { category: "Water", count: 22 }, { category: "Lights", count: 14 }, { category: "Health", count: 17 }, { category: "Other", count: 9 },
];

export const CHART_DEPT = [
  { dept: "Roads", assigned: 28, resolved: 20 }, { dept: "Drainage", assigned: 19, resolved: 12 },
  { dept: "Waste", assigned: 35, resolved: 30 }, { dept: "Water", assigned: 22, resolved: 15 },
  { dept: "Electrical", assigned: 14, resolved: 11 }, { dept: "Health", assigned: 17, resolved: 10 },
];

export const CHART_PRIORITY = [
  { name: "Critical", value: 18, color: "#ef4444" }, { name: "High", value: 34, color: "#f97316" },
  { name: "Medium", value: 52, color: "#eab308" }, { name: "Low", value: 40, color: "#22c55e" },
];

export const MAP_MARKERS = DEMO_COMPLAINTS.map(c => ({
  id: c.id, lat: c.lat, lng: c.lng, category: c.category,
  status: c.status, priority: c.priority, title: c.title,
}));
