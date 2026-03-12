import { Link } from "wouter";
import { LayoutDashboard, CalendarDays, LogOut, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { useListTarefas } from "@workspace/api-client-react";

export default function Home() {
  const { user, logout } = useAuth();
  
  // Fetch just to show some quick stats
  const { data: tasks = [] } = useListTarefas({});
  
  const pendingCount = tasks.filter(t => t.status !== "Concluída").length;
  const completedCount = tasks.filter(t => t.status === "Concluída").length;

  return (
    <Layout>
      <div className="flex-1 overflow-y-auto bg-background">
        <div className="max-w-5xl mx-auto p-6 md:p-10">
          
          <div className="mb-12">
            <h1 className="text-4xl font-display font-extrabold text-foreground tracking-tight">
              Bem-vindo, {user?.nome?.split(' ')[0]}! 👋
            </h1>
            <p className="text-lg text-muted-foreground mt-2">
              Pronto para ser produtivo hoje? Você tem <span className="font-semibold text-primary">{pendingCount} tarefas</span> pendentes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-card rounded-2xl p-6 shadow-sm border border-border">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <LayoutDashboard className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-2xl font-bold">{tasks.length}</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total de Tarefas</p>
            </div>
            
            <div className="bg-card rounded-2xl p-6 shadow-sm border border-border">
              <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center mb-4">
                <CalendarDays className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-2xl font-bold">{pendingCount}</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Em Aberto</p>
            </div>

            <div className="bg-card rounded-2xl p-6 shadow-sm border border-border">
              <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold">{completedCount}</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Concluídas</p>
            </div>
          </div>

          <h2 className="text-xl font-bold mb-6">Acesso Rápido</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link 
              href="/kanban"
              className="group bg-gradient-to-br from-primary to-accent p-8 rounded-3xl shadow-lg shadow-primary/20 text-white relative overflow-hidden transition-all hover:scale-[1.02]"
            >
              <div className="absolute right-0 top-0 -translate-y-1/4 translate-x-1/4 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
              <LayoutDashboard className="w-10 h-10 mb-6 opacity-90" />
              <h3 className="text-2xl font-bold mb-2">Quadro Kanban</h3>
              <p className="text-white/80 mb-6">Gerencie o fluxo de suas tarefas arrastando cards.</p>
              <div className="flex items-center gap-2 font-semibold group-hover:gap-3 transition-all">
                Acessar <ArrowRight className="w-5 h-5" />
              </div>
            </Link>

            <Link 
              href="/calendario"
              className="group bg-card p-8 rounded-3xl shadow-md border border-border hover:border-primary/30 relative overflow-hidden transition-all hover:shadow-xl"
            >
              <CalendarDays className="w-10 h-10 mb-6 text-primary" />
              <h3 className="text-2xl font-bold mb-2 text-foreground">Calendário</h3>
              <p className="text-muted-foreground mb-6">Visualize seus prazos e compromissos no mês.</p>
              <div className="flex items-center gap-2 font-semibold text-primary group-hover:gap-3 transition-all">
                Acessar <ArrowRight className="w-5 h-5" />
              </div>
            </Link>
          </div>

          <div className="mt-12 text-center md:text-left">
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive font-medium transition-colors"
            >
              <LogOut className="w-5 h-5" /> Sair da Aplicação
            </button>
          </div>

        </div>
      </div>
    </Layout>
  );
}
