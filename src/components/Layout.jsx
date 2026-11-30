import Sidebar from "./Sidebar";

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen" style={{ background: "#eef2f7" }}>
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto min-h-screen">{children}</main>
    </div>
  );
}
