import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CheckSquare, Loader2, UserPlus } from "lucide-react";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const registerSchema = z.object({
  nome: z.string().min(2, "Nome muito curto"),
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
  confirmarSenha: z.string()
}).refine((data) => data.senha === data.confirmarSenha, {
  message: "As senhas não coincidem",
  path: ["confirmarSenha"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      const res = await registerMutation.mutateAsync({ 
        data: { nome: data.nome, email: data.email, senha: data.senha } 
      });
      login(res.token);
      toast({ title: "Conta criada com sucesso!" });
      setLocation("/home");
    } catch (err: any) {
      toast({ 
        title: "Erro no Cadastro", 
        description: err.message || "Verifique os dados e tente novamente.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
      
      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl shadow-black/5 border border-border/50 p-8 md:p-10 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
            <CheckSquare className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">Criar nova conta</h1>
          <p className="text-muted-foreground mt-1 text-center">Organize suas tarefas de forma simples e visual.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground">Nome completo</label>
            <input
              type="text"
              placeholder="João Silva"
              {...register("nome")}
              className={cn(
                "w-full px-4 py-2.5 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-4 focus:ring-primary/10",
                errors.nome ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              )}
            />
            {errors.nome && <p className="text-sm text-destructive">{errors.nome.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground">E-mail</label>
            <input
              type="email"
              placeholder="seu@email.com"
              {...register("email")}
              className={cn(
                "w-full px-4 py-2.5 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-4 focus:ring-primary/10",
                errors.email ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              )}
            />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground">Senha</label>
            <input
              type="password"
              placeholder="••••••••"
              {...register("senha")}
              className={cn(
                "w-full px-4 py-2.5 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-4 focus:ring-primary/10",
                errors.senha ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              )}
            />
            {errors.senha && <p className="text-sm text-destructive">{errors.senha.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground">Confirmar Senha</label>
            <input
              type="password"
              placeholder="••••••••"
              {...register("confirmarSenha")}
              className={cn(
                "w-full px-4 py-2.5 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-4 focus:ring-primary/10",
                errors.confirmarSenha ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              )}
            />
            {errors.confirmarSenha && <p className="text-sm text-destructive">{errors.confirmarSenha.message}</p>}
          </div>

          <button
            type="submit"
            disabled={registerMutation.isPending}
            className="w-full py-3.5 mt-2 rounded-xl bg-foreground text-background font-semibold shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {registerMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-5 h-5" />}
            Cadastrar
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-muted-foreground">
          Já possui uma conta?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline transition-colors">
            Fazer login
          </Link>
        </p>
      </div>
    </div>
  );
}
