import { Router, type IRouter } from "express";
import { db, tarefasTable } from "@workspace/db";
import { eq, and, or, ilike, sql } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

const VALID_STATUSES = ["Nova", "Pendente", "Em Andamento", "Concluída"] as const;
type TarefaStatus = typeof VALID_STATUSES[number];

function isValidStatus(s: unknown): s is TarefaStatus {
  return VALID_STATUSES.includes(s as TarefaStatus);
}

function computeEmAtraso(dataPrevisao: string | null, status: string): boolean {
  if (!dataPrevisao || status === "Concluída") return false;
  const hoje = new Date().toISOString().slice(0, 10);
  return dataPrevisao < hoje;
}

function formatTarefa(t: typeof tarefasTable.$inferSelect) {
  return {
    id: t.id,
    usuarioId: t.usuarioId,
    titulo: t.titulo,
    descricao: t.descricao ?? null,
    dataInicio: t.dataInicio,
    dataPrevisao: t.dataPrevisao ?? null,
    status: t.status,
    emAtraso: computeEmAtraso(t.dataPrevisao ?? null, t.status),
    criadoEm: t.criadoEm,
    atualizadoEm: t.atualizadoEm,
  };
}

router.use(requireAuth);

router.get("/tarefas", async (req: AuthRequest, res) => {
  try {
    const q = req.query.q as string | undefined;
    const userId = req.user!.userId;

    let tasks;
    if (q && q.trim()) {
      tasks = await db
        .select()
        .from(tarefasTable)
        .where(
          and(
            eq(tarefasTable.usuarioId, userId),
            or(
              ilike(tarefasTable.titulo, `%${q.trim()}%`),
              ilike(tarefasTable.descricao, `%${q.trim()}%`)
            )
          )
        )
        .orderBy(tarefasTable.criadoEm);
    } else {
      tasks = await db
        .select()
        .from(tarefasTable)
        .where(eq(tarefasTable.usuarioId, userId))
        .orderBy(tarefasTable.criadoEm);
    }

    res.json(tasks.map(formatTarefa));
  } catch (err) {
    console.error("List tarefas error:", err);
    res.status(500).json({ error: "Internal", message: "Erro interno do servidor" });
  }
});

router.post("/tarefas", async (req: AuthRequest, res) => {
  try {
    const { titulo, descricao, dataInicio, dataPrevisao, status } = req.body;
    const userId = req.user!.userId;

    if (!titulo || typeof titulo !== "string" || titulo.trim().length === 0) {
      res.status(400).json({ error: "Validation", message: "Título é obrigatório" });
      return;
    }
    if (titulo.trim().length > 20) {
      res.status(400).json({ error: "Validation", message: "Título deve ter no máximo 20 caracteres" });
      return;
    }
    if (descricao && descricao.length > 1500) {
      res.status(400).json({ error: "Validation", message: "Descrição deve ter no máximo 1500 caracteres" });
      return;
    }
    if (!dataInicio) {
      res.status(400).json({ error: "Validation", message: "Data de início é obrigatória" });
      return;
    }
    if (!isValidStatus(status)) {
      res.status(400).json({ error: "Validation", message: "Status inválido" });
      return;
    }
    if (dataPrevisao && dataPrevisao < dataInicio) {
      res.status(400).json({ error: "Validation", message: "Data de previsão não pode ser anterior à data de início" });
      return;
    }

    const [task] = await db
      .insert(tarefasTable)
      .values({
        usuarioId: userId,
        titulo: titulo.trim(),
        descricao: descricao || null,
        dataInicio,
        dataPrevisao: dataPrevisao || null,
        status,
      })
      .returning();

    res.status(201).json(formatTarefa(task));
  } catch (err) {
    console.error("Create tarefa error:", err);
    res.status(500).json({ error: "Internal", message: "Erro interno do servidor" });
  }
});

router.get("/tarefas/:id", async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user!.userId;

    const [task] = await db
      .select()
      .from(tarefasTable)
      .where(and(eq(tarefasTable.id, id), eq(tarefasTable.usuarioId, userId)))
      .limit(1);

    if (!task) {
      res.status(404).json({ error: "NotFound", message: "Tarefa não encontrada" });
      return;
    }

    res.json(formatTarefa(task));
  } catch (err) {
    console.error("Get tarefa error:", err);
    res.status(500).json({ error: "Internal", message: "Erro interno do servidor" });
  }
});

router.put("/tarefas/:id", async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user!.userId;
    const { titulo, descricao, dataInicio, dataPrevisao, status } = req.body;

    const [existing] = await db
      .select()
      .from(tarefasTable)
      .where(and(eq(tarefasTable.id, id), eq(tarefasTable.usuarioId, userId)))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "NotFound", message: "Tarefa não encontrada" });
      return;
    }

    if (titulo !== undefined) {
      if (typeof titulo !== "string" || titulo.trim().length === 0) {
        res.status(400).json({ error: "Validation", message: "Título é obrigatório" });
        return;
      }
      if (titulo.trim().length > 20) {
        res.status(400).json({ error: "Validation", message: "Título deve ter no máximo 20 caracteres" });
        return;
      }
    }
    if (descricao && descricao.length > 1500) {
      res.status(400).json({ error: "Validation", message: "Descrição deve ter no máximo 1500 caracteres" });
      return;
    }
    if (status !== undefined && !isValidStatus(status)) {
      res.status(400).json({ error: "Validation", message: "Status inválido" });
      return;
    }

    const newDataInicio = dataInicio ?? existing.dataInicio;
    const newDataPrevisao = dataPrevisao !== undefined ? (dataPrevisao || null) : existing.dataPrevisao;

    if (newDataPrevisao && newDataPrevisao < newDataInicio) {
      res.status(400).json({ error: "Validation", message: "Data de previsão não pode ser anterior à data de início" });
      return;
    }

    const [updated] = await db
      .update(tarefasTable)
      .set({
        titulo: titulo !== undefined ? titulo.trim() : existing.titulo,
        descricao: descricao !== undefined ? (descricao || null) : existing.descricao,
        dataInicio: newDataInicio,
        dataPrevisao: newDataPrevisao,
        status: status ?? existing.status,
        atualizadoEm: sql`NOW()`,
      })
      .where(and(eq(tarefasTable.id, id), eq(tarefasTable.usuarioId, userId)))
      .returning();

    res.json(formatTarefa(updated));
  } catch (err) {
    console.error("Update tarefa error:", err);
    res.status(500).json({ error: "Internal", message: "Erro interno do servidor" });
  }
});

router.delete("/tarefas/:id", async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user!.userId;

    const [existing] = await db
      .select()
      .from(tarefasTable)
      .where(and(eq(tarefasTable.id, id), eq(tarefasTable.usuarioId, userId)))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "NotFound", message: "Tarefa não encontrada" });
      return;
    }

    await db
      .delete(tarefasTable)
      .where(and(eq(tarefasTable.id, id), eq(tarefasTable.usuarioId, userId)));

    res.json({ message: "Tarefa excluída com sucesso" });
  } catch (err) {
    console.error("Delete tarefa error:", err);
    res.status(500).json({ error: "Internal", message: "Erro interno do servidor" });
  }
});

router.patch("/tarefas/:id/status", async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user!.userId;
    const { status } = req.body;

    if (!isValidStatus(status)) {
      res.status(400).json({ error: "Validation", message: "Status inválido" });
      return;
    }

    const [existing] = await db
      .select()
      .from(tarefasTable)
      .where(and(eq(tarefasTable.id, id), eq(tarefasTable.usuarioId, userId)))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "NotFound", message: "Tarefa não encontrada" });
      return;
    }

    const [updated] = await db
      .update(tarefasTable)
      .set({ status, atualizadoEm: sql`NOW()` })
      .where(and(eq(tarefasTable.id, id), eq(tarefasTable.usuarioId, userId)))
      .returning();

    res.json(formatTarefa(updated));
  } catch (err) {
    console.error("Update status error:", err);
    res.status(500).json({ error: "Internal", message: "Erro interno do servidor" });
  }
});

export default router;
