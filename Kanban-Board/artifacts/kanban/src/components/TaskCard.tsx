import { useState } from "react";
import { Tarefa } from "@workspace/api-client-react";
import { Draggable } from "@hello-pangea/dnd";
import { Calendar, AlertCircle } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { useTaskModal } from "@/contexts/TaskModalContext";

interface TaskCardProps {
  task: Tarefa;
  index: number;
}

export function TaskCard({ task, index }: TaskCardProps) {
  const { openEditTask } = useTaskModal();
  const [expanded, setExpanded] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Nova': return 'bg-[var(--color-status-nova)] text-[var(--color-status-nova-fg)] border-border';
      case 'Pendente': return 'bg-[var(--color-status-pendente)] text-[var(--color-status-pendente-fg)] border-[var(--color-status-pendente-fg)]/20';
      case 'Em Andamento': return 'bg-[var(--color-status-andamento)] text-[var(--color-status-andamento-fg)] border-[var(--color-status-andamento-fg)]/20';
      case 'Concluída': return 'bg-[var(--color-status-concluida)] text-[var(--color-status-concluida-fg)] border-[var(--color-status-concluida-fg)]/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const hasDescription = task.descricao && task.descricao.trim().length > 0;
  const isDescriptionLong = hasDescription && task.descricao!.length > 60;

  return (
    <Draggable draggableId={task.id.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => openEditTask(task)}
          className={cn(
            "group bg-card rounded-xl p-4 border transition-all duration-200 cursor-pointer select-none",
            snapshot.isDragging 
              ? "shadow-xl border-primary ring-2 ring-primary/20 scale-[1.02] z-50" 
              : "shadow-sm border-border hover:shadow-md hover:border-primary/50"
          )}
        >
          <div className="flex flex-col gap-3">
            {/* Header: Title & Badges */}
            <div className="flex justify-between items-start gap-2">
              <h4 className="font-semibold text-foreground leading-tight line-clamp-2">
                {task.titulo}
              </h4>
            </div>

            {/* Description */}
            {hasDescription && (
              <div 
                className="text-sm text-muted-foreground relative"
                onClick={(e) => {
                  if (isDescriptionLong) {
                    e.stopPropagation();
                    setExpanded(!expanded);
                  }
                }}
              >
                <p className={cn("whitespace-pre-wrap", !expanded && "line-clamp-2")}>
                  {task.descricao}
                </p>
                {isDescriptionLong && !expanded && (
                  <span className="text-xs font-medium text-primary hover:underline mt-1 inline-block cursor-pointer">
                    Ver mais
                  </span>
                )}
              </div>
            )}

            {/* Footer: Dates & Status */}
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide uppercase border",
                getStatusColor(task.status)
              )}>
                {task.status}
              </span>

              {task.emAtraso && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold tracking-wide uppercase bg-destructive/10 text-destructive border border-destructive/20">
                  <AlertCircle className="w-3 h-3" /> Atraso
                </span>
              )}

              <div className="ml-auto flex items-center gap-3 text-xs font-medium text-muted-foreground">
                {task.dataPrevisao && (
                  <div className={cn(
                    "flex items-center gap-1.5",
                    task.emAtraso ? "text-destructive" : ""
                  )}>
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(task.dataPrevisao)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
