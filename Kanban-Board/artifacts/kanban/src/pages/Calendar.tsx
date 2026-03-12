import { useState, useMemo } from "react";
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  eachDayOfInterval,
  isToday
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { useListTarefas } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { useTaskModal } from "@/contexts/TaskModalContext";
import { cn } from "@/lib/utils";

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { openEditTask } = useTaskModal();
  const { data: tasks = [] } = useListTarefas();

  // Calendar Math
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date());

  // Map tasks to dates
  const tasksByDate = useMemo(() => {
    const map = new Map<string, any[]>();
    tasks.forEach(task => {
      const dateStr = task.dataPrevisao || task.dataInicio;
      if (!map.has(dateStr)) map.set(dateStr, []);
      map.get(dateStr)!.push(task);
    });
    return map;
  }, [tasks]);

  return (
    <Layout>
      <div className="flex flex-col h-full bg-background overflow-hidden">
        
        {/* Header */}
        <header className="px-6 py-5 border-b border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground capitalize">
                {format(currentDate, "MMMM yyyy", { locale: ptBR })}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={goToToday}
              className="px-4 py-2 text-sm font-medium border rounded-lg hover:bg-muted transition-colors mr-2"
            >
              Hoje
            </button>
            <div className="flex items-center rounded-lg border overflow-hidden">
              <button 
                onClick={prevMonth}
                className="p-2 hover:bg-muted transition-colors border-r"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={nextMonth}
                className="p-2 hover:bg-muted transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Calendar Grid */}
        <div className="flex-1 flex flex-col p-6 overflow-hidden">
          <div className="bg-card border rounded-2xl shadow-sm flex flex-col h-full overflow-hidden">
            
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 border-b bg-muted/30">
              {weekDays.map(day => (
                <div key={day} className="py-3 text-center text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="flex-1 grid grid-cols-7 grid-rows-5 sm:grid-rows-6 overflow-y-auto">
              {days.map((day, i) => {
                const isCurrentMonth = isSameMonth(day, monthStart);
                const isDayToday = isToday(day);
                const dateKey = format(day, "yyyy-MM-dd");
                const dayTasks = tasksByDate.get(dateKey) || [];

                return (
                  <div 
                    key={day.toString()} 
                    className={cn(
                      "min-h-[100px] border-b border-r p-2 flex flex-col gap-1 transition-colors hover:bg-muted/20",
                      !isCurrentMonth && "bg-muted/10 text-muted-foreground/50",
                      i % 7 === 6 && "border-r-0"
                    )}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className={cn(
                        "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                        isDayToday ? "bg-primary text-primary-foreground" : ""
                      )}>
                        {format(day, "d")}
                      </span>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                      {dayTasks.map(task => {
                        const isOverdue = task.emAtraso;
                        const isDone = task.status === "Concluída";
                        
                        let colorClass = "bg-pink-950/60 text-pink-300 border-pink-800/50";
                        if (isDone) colorClass = "bg-emerald-950/60 text-emerald-300 border-emerald-800/50";
                        else if (isOverdue) colorClass = "bg-red-950/60 text-red-300 border-red-800/50";

                        return (
                          <div 
                            key={task.id}
                            onClick={() => openEditTask(task)}
                            className={cn(
                              "text-xs px-2 py-1 rounded truncate border cursor-pointer hover:opacity-80 transition-opacity font-medium",
                              colorClass
                            )}
                            title={task.titulo}
                          >
                            {task.titulo}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
}
