import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0e1a]">
      <Sidebar />
      <div className="pl-60">
        <Topbar />
        <main className="p-4">{children}</main>
      </div>
    </div>
  );
}
