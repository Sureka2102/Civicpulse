import { useState, useEffect } from "react";
import { Bell, CheckCheck } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { notificationsAPI } from "../../services/api";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = () => {
    notificationsAPI.list()
      .then(r => setNotifications(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  const markAllRead = async () => {
    await notificationsAPI.markAllRead().catch(() => {});
    setNotifications(n => n.map(x => ({ ...x, is_read: true })));
  };

  const markOne = async (id) => {
    await notificationsAPI.markRead(id).catch(() => {});
    setNotifications(n => n.map(x => x.id === id ? { ...x, is_read: true } : x));
  };

  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <DashboardLayout>
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-black" style={{ color: "#0b1f3a" }}>Notifications</h2>
            <p className="text-sm text-slate-500 mt-0.5">{unread} unread notification{unread !== 1 ? "s" : ""}</p>
          </div>
          {unread > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl"
              style={{ color: "#10b981", background: "rgba(16,185,129,0.08)" }}>
              <CheckCheck size={14} /> Mark all read
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #e8edf2" }}>
          {loading ? (
            <div className="text-center py-16 text-slate-400 text-sm">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-16">
              <Bell size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium text-slate-500">No notifications</p>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: "#f8fafc" }}>
              {notifications.map(n => (
                <div key={n.id} onClick={() => !n.is_read && markOne(n.id)}
                  className="flex items-start gap-4 px-5 py-4 transition-colors cursor-pointer hover:bg-slate-50"
                  style={{ background: n.is_read ? "white" : "#f8fffe" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(16,185,129,0.1)" }}>
                    <Bell size={16} style={{ color: "#10b981" }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700 leading-relaxed">{n.message}</p>
                    <p className="text-xs text-slate-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                  {!n.is_read && <span className="w-2 h-2 rounded-full flex-shrink-0 mt-2" style={{ background: "#10b981" }} />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
