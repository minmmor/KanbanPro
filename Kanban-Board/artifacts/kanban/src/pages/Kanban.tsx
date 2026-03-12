import { useState, useMemo } from "react";
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";
import { Plus, Search, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useListTarefas, useUpdateTarefaStatus, TarefaStatus, getListTarefasQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { TaskCard } from "@/components/TaskCard";
import { useTaskModal } from "@/contexts/TaskModalContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const COLUMNS: TarefaStatus[] = ["Nova", "Pendente", "Em Andamento", "Concluída"];

export default function Kanban() {
  const [searchTerm, setSearchTerm] = useState("");
  const { openNewTask } = useTaskModal();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tasks, isLoading } = useListTarefas({ q: searchTerm || undefined });
  const updateStatusMutation = useUpdateTarefaStatus();

  // Group tasks by status for efficient rendering
  const tasksByStatus = useMemo(() => {
    const grouped = {
      "Nova": [],
      "Pendente": [],
      "Em Andamento": [],
      "Concluída": []
    } as Record<TarefaStatus, any[]>;
    
    if (tasks) {
      tasks.forEach(task => {
        if (grouped[task.status]) {
          grouped[task.status].push(task);
        }
      });
    }
    return grouped;
  }, [tasks]);

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskId = parseInt(draggableId, 10);
    const newStatus = destination.droppableId as TarefaStatus;

    // Optimistic Update
    queryClient.setQueryData(getListTarefasQueryKey({ q: searchTerm || undefined }), (oldData: any[]) => {
      if (!oldData) return [];
      return oldData.map(t => t.id === taskId ? { ...t, status: newStatus } : t);
    });

    try {
      await updateStatusMutation.mutateAsync({ id: taskId, data: { status: newStatus } });
    } catch (err) {
      // Revert on error by invalidating
      queryClient.invalidateQueries({ queryKey: getListTarefasQueryKey() });
      toast({ 
        title: "Erro ao atualizar status", 
        variant: "destructive" 
      });
    }
  };

  const getColumnColor = (status: TarefaStatus) => {
    switch (status) {
      case 'Nova': return 'bg-cyan-950/50 border-cyan-700/40 text-cyan-300';
      case 'Pendente': return 'bg-amber-950/50 border-amber-700/40 text-amber-300';
      case 'Em Andamento': return 'bg-violet-950/50 border-violet-700/40 text-violet-300';
      case 'Concluída': return 'bg-emerald-950/50 border-emerald-700/40 text-emerald-300';
      default: return 'bg-muted/60 border-border text-foreground';
    }
  };

  return (
    <Layout>
      <div className="flex flex-col h-full bg-background">
        
        {/* Header */}
        <header className="px-6 py-5 border-b border-border bg-card flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Quadro Kanban</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Organize o fluxo do seu trabalho</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input 
                type="text"
                placeholder="Buscar tarefas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 bg-muted/50 border-transparent focus:bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-lg text-sm w-full md:w-64 transition-all"
              />
            </div>
            <button 
              onClick={openNewTask}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium shadow-md shadow-primary/20 hover:bg-primary/90 transition-all shrink-0"
            >
              <Plus className="w-5 h-5" /> <span className="hidden sm:inline">Nova Tarefa</span>
            </button>
          </div>
        </header>

        {/* Board */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden p-6">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <DragDropContext onDragEnd={onDragEnd}>
              <div className="flex h-full gap-6 items-start pb-4 min-w-max">
                {COLUMNS.map((status) => (
                  <div key={status} className="flex flex-col w-80 max-h-full shrink-0">
                    
                    {/* Column Header */}
                    <div className={cn("px-4 py-3 rounded-t-xl border-t border-x border-b-0 font-bold flex items-center justify-between", getColumnColor(status))}>
                      <span className="text-sm uppercase tracking-wider">{status}</span>
                      <span className="bg-white/60 text-black/70 px-2 py-0.5 rounded-full text-xs">
                        {tasksByStatus[status].length}
                      </span>
                    </div>

                    {/* Column Body (Droppable) */}
                    <Droppable droppableId={status}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={cn(
                            "flex-1 p-3 rounded-b-xl border border-border min-h-[150px] overflow-y-auto transition-colors flex flex-col gap-3",
                            snapshot.isDraggingOver ? "bg-primary/5" : "bg-muted/30"
                          )}
                        >
                          {tasksByStatus[status].map((task, index) => (
                            <TaskCard key={task.id} task={task} index={index} />
                          ))}
                          {provided.placeholder}
                          
                          {/* Add task button at bottom of column */}
                          <button 
                            onClick={openNewTask}
                            className="flex items-center justify-center gap-2 w-full py-3 mt-2 rounded-lg border-2 border-dashed border-border text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-primary/5 transition-all text-sm font-medium"
                          >
                            <Plus className="w-4 h-4" /> Adicionar
                          </button>
                        </div>
                      )}
                    </Droppable>
                  </div>
                ))}
              </div>
            </DragDropContext>
          )}
        </div>
      </div>
    </Layout>
  );
}
