import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CheckSquare, Loader2, ArrowRight } from "lucide-react";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const res = await loginMutation.mutateAsync({ data });
      login(res.token);
      toast({ title: "Login realizado com sucesso!" });
      setLocation("/home");
    } catch (err: any) {
      toast({ 
        title: "Erro de Autenticação", 
        description: err.message || "E-mail ou senha incorretos.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl shadow-black/5 border border-border/50 p-8 md:p-10 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25 mb-4">
            <CheckSquare className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">Bem-vindo de volta</h1>
          <p className="text-muted-foreground mt-2">Acesse sua conta para gerenciar suas tarefas.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground">E-mail</label>
            <input
              type="email"
              placeholder="seu@email.com"
              {...register("email")}
              className={cn(
                "w-full px-4 py-3 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-4 focus:ring-primary/10",
                errors.email ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              )}
            />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-foreground">Senha</label>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              {...register("senha")}
              className={cn(
                "w-full px-4 py-3 rounded-xl border bg-background text-foreground transition-all focus:outline-none focus:ring-4 focus:ring-primary/10",
                errors.senha ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              )}
            />
            {errors.senha && <p className="text-sm text-destructive">{errors.senha.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:transform-none"
          >
            {loginMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Entrar na plataforma"}
            {!loginMutation.isPending && <ArrowRight className="w-5 h-5" />}
          </button>
        </form>

        <p className="text-center mt-8 text-sm text-muted-foreground">
          Ainda não tem uma conta?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline transition-colors">
            Cadastrar-se
          </Link>
        </p>
      </div>
    </div>
  );
}
