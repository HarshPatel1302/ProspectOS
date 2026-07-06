import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { NewLeadNotifier } from "@/components/notifications/NewLeadNotifier";
import { COMPANY_INFO } from "@/lib/constants";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0e1a]">
      <NewLeadNotifier />
      <Sidebar />
      <div className="md:pl-60">
        <Topbar />
        <main className="p-4 pb-16">{children}</main>
        <footer className="fixed bottom-0 right-0 left-0 md:left-60 border-t border-white/10 bg-[#0f1525] px-4 py-2 text-center text-[10px] text-muted-foreground">
          {COMPANY_INFO.name} · WhatsApp {COMPANY_INFO.contactWhatsApp}
        </footer>
      </div>
    </div>
  );
}
