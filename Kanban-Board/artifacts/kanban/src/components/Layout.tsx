import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, CalendarDays, LogOut, CheckSquare } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { TaskModalProvider } from "@/contexts/TaskModalContext";
import { TaskModal } from "./TaskModal";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { href: "/home", label: "Início", icon: CheckSquare },
    { href: "/kanban", label: "Kanban", icon: LayoutDashboard },
    { href: "/calendario", label: "Calendário", icon: CalendarDays },
  ];

  return (
    <TaskModalProvider>
      <div className="min-h-screen bg-background flex flex-col md:flex-row">
        {/* Sidebar */}
        <aside className="w-full md:w-64 bg-card border-b md:border-b-0 md:border-r border-border flex flex-col z-10 shrink-0">
          <div className="p-6 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-foreground">KanbanPro</span>
          </div>

          <nav className="flex-1 px-4 pb-4 md:py-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium whitespace-nowrap shrink-0",
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-border mt-auto hidden md:block">
            <div className="flex items-center gap-3 mb-4 px-2">
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center font-bold text-sm text-foreground">
                {user?.nome?.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col truncate">
                <span className="text-sm font-semibold truncate">{user?.nome}</span>
                <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
              </div>
            </div>
            <button 
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sair da conta
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          {children}
        </main>
      </div>

      <TaskModal />
    </TaskModalProvider>
  );
}
