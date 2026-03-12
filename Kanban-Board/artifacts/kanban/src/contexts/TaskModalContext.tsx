import { createContext, useContext, useState, ReactNode } from "react";
import { Tarefa } from "@workspace/api-client-react";

interface TaskModalContextType {
  isOpen: boolean;
  taskToEdit: Tarefa | null;
  openNewTask: () => void;
  openEditTask: (task: Tarefa) => void;
  closeModal: () => void;
}

const TaskModalContext = createContext<TaskModalContextType | undefined>(undefined);

export function TaskModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Tarefa | null>(null);

  const openNewTask = () => {
    setTaskToEdit(null);
    setIsOpen(true);
  };

  const openEditTask = (task: Tarefa) => {
    setTaskToEdit(task);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setTimeout(() => setTaskToEdit(null), 200); // Wait for transition
  };

  return (
    <TaskModalContext.Provider value={{ isOpen, taskToEdit, openNewTask, openEditTask, closeModal }}>
      {children}
    </TaskModalContext.Provider>
  );
}

export function useTaskModal() {
  const context = useContext(TaskModalContext);
  if (context === undefined) {
    throw new Error("useTaskModal must be used within a TaskModalProvider");
  }
  return context;
}
