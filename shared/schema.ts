import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const queries = pgTable("queries", {
  id: serial("id").primaryKey(),
  topic: text("topic").notNull(),
  sliderValue: integer("slider_value").notNull(), // 0 to 100
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  finalAnswer: text("final_answer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const agentResponses = pgTable("agent_responses", {
  id: serial("id").primaryKey(),
  queryId: integer("query_id").notNull(),
  agentType: text("agent_type").notNull(), // 'peer_review', 'popular_culture'
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const queriesRelations = relations(queries, ({ many }) => ({
  agentResponses: many(agentResponses),
}));

export const agentResponsesRelations = relations(agentResponses, ({ one }) => ({
  query: one(queries, {
    fields: [agentResponses.queryId],
    references: [queries.id],
  }),
}));

export const insertQuerySchema = createInsertSchema(queries).omit({ 
  id: true, 
  createdAt: true, 
  status: true, 
  finalAnswer: true 
});

export const insertAgentResponseSchema = createInsertSchema(agentResponses).omit({ 
  id: true, 
  createdAt: true 
});

export type Query = typeof queries.$inferSelect;
export type InsertQuery = z.infer<typeof insertQuerySchema>;
export type AgentResponse = typeof agentResponses.$inferSelect;
export type InsertAgentResponse = z.infer<typeof insertAgentResponseSchema>;

// Detailed response type including relations
export type QueryWithResponses = Query & {
  agentResponses: AgentResponse[];
};
