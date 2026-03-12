import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { X, Loader2, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useCreateTarefa, 
  useUpdateTarefa, 
  useDeleteTarefa,
  TarefaStatus,
  getListTarefasQueryKey
} from "@workspace/api-client-react";
import { useTaskModal } from "@/contexts/TaskModalContext";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const taskSchema = z.object({
  titulo: z.string().min(1, "O título é obrigatório").max(20, "Máximo de 20 caracteres"),
  descricao: z.string().max(1500, "Máximo de 1500 caracteres").optional().nullable(),
  dataInicio: z.string().min(1, "Data de início é obrigatória"),
  hasPrevisao: z.boolean(),
  dataPrevisao: z.string().optional().nullable(),
  status: z.enum(["Nova", "Pendente", "Em Andamento", "Concluída"]),
}).refine(data => {
  if (data.hasPrevisao && !data.dataPrevisao) return false;
  return true;
}, {
  message: "Data de previsão é obrigatória se marcada",
  path: ["dataPrevisao"]
}).refine(data => {
  if (data.hasPrevisao && data.dataPrevisao && data.dataInicio) {
    return new Date(data.dataPrevisao) >= new Date(data.dataInicio);
  }
  return true;
}, {
  message: "A data de previsão não pode ser anterior à data de início",
  path: ["dataPrevisao"]
});

type TaskFormValues = z.infer<typeof taskSchema>;

export function TaskModal() {
  const { isOpen, taskToEdit, closeModal } = useTaskModal();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const createMutation = useCreateTarefa();
  const updateMutation = useUpdateTarefa();
  const deleteMutation = useDeleteTarefa();

  const isPending = createMutation.isPending || updateMutation.isPending;

  const today = new Date().toISOString().split('T')[0];

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      titulo: "",
      descricao: "",
      dataInicio: today,
      hasPrevisao: false,
      dataPrevisao: "",
      status: "Nova",
    }
  });

  const { watch, reset, handleSubmit, formState: { errors } } = form;
  const titulo = watch("titulo") || "";
  const descricao = watch("descricao") || "";
  const hasPrevisao = watch("hasPrevisao");

  useEffect(() => {
    if (isOpen) {
      if (taskToEdit) {
        reset({
          titulo: taskToEdit.titulo,
          descricao: taskToEdit.descricao || "",
          dataInicio: taskToEdit.dataInicio,
          hasPrevisao: !!taskToEdit.dataPrevisao,
          dataPrevisao: taskToEdit.dataPrevisao || "",
          status: taskToEdit.status,
        });
      } else {
        reset({
          titulo: "",
          descricao: "",
          dataInicio: today,
          hasPrevisao: false,
          dataPrevisao: "",
          status: "Nova",
        });
      }
      setShowDeleteConfirm(false);
    }
  }, [isOpen, taskToEdit, reset, today]);

  if (!isOpen) return null;

  const onSubmit = async (data: TaskFormValues) => {
    try {
      const payload = {
        titulo: data.titulo,
        descricao: data.descricao || null,
        dataInicio: data.dataInicio,
        dataPrevisao: data.hasPrevisao ? data.dataPrevisao : null,
        status: data.status as TarefaStatus,
      };

      if (taskToEdit) {
        await updateMutation.mutateAsync({ id: taskToEdit.id, data: payload });
        toast({ title: "Tarefa atualizada com sucesso!" });
      } else {
        await createMutation.mutateAsync({ data: payload });
        toast({ title: "Tarefa criada com sucesso!" });
      }
      
      queryClient.invalidateQueries({ queryKey: getListTarefasQueryKey(), exact: false });
      closeModal();
    } catch (err: any) {
      toast({ 
        title: "Erro ao salvar", 
        description: err.message || "Ocorreu um erro inesperado.",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async () => {
    if (!taskToEdit) return;
    try {
      await deleteMutation.mutateAsync({ id: taskToEdit.id });
      toast({ title: "Tarefa excluída com sucesso!" });
      queryClient.invalidateQueries({ queryKey: getListTarefasQueryKey(), exact: false });
      closeModal();
    } catch (err: any) {
       toast({ 
        title: "Erro ao excluir", 
        description: err.message || "Ocorreu um erro inesperado.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-card w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-xl font-bold text-foreground">
            {taskToEdit ? "Editar Tarefa" : "Nova Tarefa"}
          </h2>
          <button 
            onClick={closeModal}
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {showDeleteConfirm ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-8">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-2">
                <Trash2 className="w-8 h-8 text-destructive" />
              </div>
              <h3 className="text-lg font-bold">Excluir tarefa permanentemente?</h3>
              <p className="text-muted-foreground">Esta ação não pode ser desfeita.</p>
              <div className="flex gap-3 mt-6 w-full">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-border text-foreground hover:bg-muted font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90 font-medium transition-colors flex justify-center items-center"
                >
                  {deleteMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sim, Excluir"}
                </button>
              </div>
            </div>
          ) : (
            <form id="task-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              
              {/* Título */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-foreground">Título *</label>
                  <span className={cn("text-xs", titulo.length > 20 ? "text-destructive" : "text-muted-foreground")}>
                    {titulo.length}/20
                  </span>
                </div>
                <input
                  {...form.register("titulo")}
                  placeholder="Nome da tarefa"
                  className={cn(
                    "w-full px-4 py-2.5 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-2 focus:ring-primary/20",
                    errors.titulo ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                  )}
                />
                {errors.titulo && <p className="text-sm text-destructive">{errors.titulo.message}</p>}
              </div>

              {/* Descrição */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-foreground">Descrição</label>
                  <span className={cn("text-xs", descricao.length > 1500 ? "text-destructive" : "text-muted-foreground")}>
                    {descricao.length}/1500
                  </span>
                </div>
                <textarea
                  {...form.register("descricao")}
                  placeholder="Detalhes da tarefa..."
                  rows={4}
                  className={cn(
                    "w-full px-4 py-2.5 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none",
                    errors.descricao ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                  )}
                />
                {errors.descricao && <p className="text-sm text-destructive">{errors.descricao.message}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Data de Início */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground">Data de Início *</label>
                  <input
                    type="date"
                    {...form.register("dataInicio")}
                    className={cn(
                      "w-full px-4 py-2.5 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-2 focus:ring-primary/20",
                      errors.dataInicio ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                    )}
                  />
                  {errors.dataInicio && <p className="text-sm text-destructive">{errors.dataInicio.message}</p>}
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground">Status *</label>
                  <select
                    {...form.register("status")}
                    className={cn(
                      "w-full px-4 py-2.5 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none",
                      errors.status ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                    )}
                  >
                    <option value="Nova">Nova</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Em Andamento">Em Andamento</option>
                    <option value="Concluída">Concluída</option>
                  </select>
                </div>
              </div>

              {/* Data Previsão Checkbox */}
              <div className="space-y-3 pt-2">
                <label className="flex items-center space-x-3 cursor-pointer group w-fit">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="checkbox"
                      {...form.register("hasPrevisao")}
                      className="peer appearance-none w-5 h-5 border-2 border-border rounded-md checked:bg-primary checked:border-primary transition-all"
                    />
                    <svg className="absolute w-3.5 h-3.5 text-primary-foreground pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 14 10" fill="none">
                      <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                    Definir data de previsão
                  </span>
                </label>

                {hasPrevisao && (
                  <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-200">
                    <input
                      type="date"
                      {...form.register("dataPrevisao")}
                      className={cn(
                        "w-full sm:w-1/2 px-4 py-2.5 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-2 focus:ring-primary/20",
                        errors.dataPrevisao ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                      )}
                    />
                    {errors.dataPrevisao && <p className="text-sm text-destructive">{errors.dataPrevisao.message}</p>}
                  </div>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {!showDeleteConfirm && (
          <div className="px-6 py-4 border-t border-border bg-muted/30 flex items-center justify-between">
            {taskToEdit ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" /> Excluir
              </button>
            ) : <div></div>}
            
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="task-form"
                disabled={isPending}
                className="px-6 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:bg-primary/90 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                {taskToEdit ? "Salvar" : "Criar Tarefa"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
