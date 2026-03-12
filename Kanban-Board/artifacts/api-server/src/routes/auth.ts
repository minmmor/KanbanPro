import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, usuariosTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken, requireAuth, type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

router.post("/auth/register", async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || typeof nome !== "string" || nome.trim().length === 0) {
      res.status(400).json({ error: "Validation", message: "Nome é obrigatório" });
      return;
    }
    if (!email || typeof email !== "string") {
      res.status(400).json({ error: "Validation", message: "Email é obrigatório" });
      return;
    }
    if (!senha || typeof senha !== "string" || senha.length < 6) {
      res.status(400).json({ error: "Validation", message: "Senha deve ter pelo menos 6 caracteres" });
      return;
    }

    const existing = await db
      .select()
      .from(usuariosTable)
      .where(eq(usuariosTable.email, email.toLowerCase()))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({ error: "Conflict", message: "Email já cadastrado" });
      return;
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const [user] = await db
      .insert(usuariosTable)
      .values({ nome: nome.trim(), email: email.toLowerCase(), senhaHash })
      .returning();

    const token = signToken({ userId: user.id, email: user.email });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        criadoEm: user.criadoEm,
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Internal", message: "Erro interno do servidor" });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      res.status(400).json({ error: "Validation", message: "Email e senha são obrigatórios" });
      return;
    }

    const [user] = await db
      .select()
      .from(usuariosTable)
      .where(eq(usuariosTable.email, email.toLowerCase()))
      .limit(1);

    if (!user) {
      res.status(401).json({ error: "Unauthorized", message: "Credenciais inválidas" });
      return;
    }

    const valid = await bcrypt.compare(senha, user.senhaHash);
    if (!valid) {
      res.status(401).json({ error: "Unauthorized", message: "Credenciais inválidas" });
      return;
    }

    const token = signToken({ userId: user.id, email: user.email });

    res.json({
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        criadoEm: user.criadoEm,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal", message: "Erro interno do servidor" });
  }
});

router.post("/auth/logout", requireAuth, (_req, res) => {
  res.json({ message: "Logout realizado com sucesso" });
});

router.get("/auth/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const [user] = await db
      .select()
      .from(usuariosTable)
      .where(eq(usuariosTable.id, req.user!.userId))
      .limit(1);

    if (!user) {
      res.status(401).json({ error: "Unauthorized", message: "Usuário não encontrado" });
      return;
    }

    res.json({
      id: user.id,
      nome: user.nome,
      email: user.email,
      criadoEm: user.criadoEm,
    });
  } catch (err) {
    console.error("GetMe error:", err);
    res.status(500).json({ error: "Internal", message: "Erro interno do servidor" });
  }
});

export default router;
