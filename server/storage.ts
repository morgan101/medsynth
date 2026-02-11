import { db } from "./db";
import { 
  queries, agentResponses, 
  type Query, type InsertQuery, 
  type AgentResponse, type InsertAgentResponse,
  type QueryWithResponses 
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  createQuery(query: InsertQuery): Promise<Query>;
  getQuery(id: number): Promise<QueryWithResponses | undefined>;
  addAgentResponse(response: InsertAgentResponse): Promise<AgentResponse>;
  updateQueryStatus(id: number, status: string, finalAnswer?: string): Promise<Query>;
}

export class DatabaseStorage implements IStorage {
  async createQuery(insertQuery: InsertQuery): Promise<Query> {
    const [query] = await db.insert(queries).values(insertQuery).returning();
    return query;
  }

  async getQuery(id: number): Promise<QueryWithResponses | undefined> {
    const [query] = await db.select().from(queries).where(eq(queries.id, id));
    if (!query) return undefined;

    const responses = await db.select().from(agentResponses).where(eq(agentResponses.queryId, id));
    
    return {
      ...query,
      agentResponses: responses,
    };
  }

  async addAgentResponse(insertResponse: InsertAgentResponse): Promise<AgentResponse> {
    const [response] = await db.insert(agentResponses).values(insertResponse).returning();
    return response;
  }

  async updateQueryStatus(id: number, status: string, finalAnswer?: string): Promise<Query> {
    const [updated] = await db
      .update(queries)
      .set({ status, finalAnswer })
      .where(eq(queries.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
