import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  date,
  timestamp,
  check,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { sql } from "drizzle-orm";
import { usuariosTable } from "./usuarios";

export const tarefasTable = pgTable(
  "tarefas",
  {
    id: serial("id").primaryKey(),
    usuarioId: integer("usuario_id")
      .references(() => usuariosTable.id, { onDelete: "cascade" })
      .notNull(),
    titulo: varchar("titulo", { length: 20 }).notNull(),
    descricao: text("descricao"),
    dataInicio: date("data_inicio").notNull().default(sql`CURRENT_DATE`),
    dataPrevisao: date("data_previsao"),
    status: varchar("status", { length: 20 })
      .notNull()
      .default("Nova"),
    criadoEm: timestamp("criado_em").defaultNow().notNull(),
    atualizadoEm: timestamp("atualizado_em").defaultNow().notNull(),
  },
  (table) => [
    check(
      "status_check",
      sql`${table.status} IN ('Nova', 'Pendente', 'Em Andamento', 'Concluída')`
    ),
    check(
      "descricao_length_check",
      sql`char_length(${table.descricao}) <= 1500`
    ),
    check(
      "data_previsao_valida",
      sql`${table.dataPrevisao} IS NULL OR ${table.dataPrevisao} >= ${table.dataInicio}`
    ),
  ]
);

export const insertTarefaSchema = createInsertSchema(tarefasTable).omit({
  id: true,
  criadoEm: true,
  atualizadoEm: true,
});

export type InsertTarefa = z.infer<typeof insertTarefaSchema>;
export type Tarefa = typeof tarefasTable.$inferSelect;
