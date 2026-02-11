import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { getPeerReviewAnalysis, getPopularCultureAnalysis, getSynthesis } from "./lib/openai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.queries.create.path, async (req, res) => {
    try {
      const input = api.queries.create.input.parse(req.body);
      
      // 1. Create the query record immediately
      const query = await storage.createQuery(input);
      
      // 2. Start the agent workflow asynchronously (fire and forget)
      processQueryWorkflow(query.id, query.topic, query.sliderValue);

      res.status(201).json(query);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.queries.get.path, async (req, res) => {
    try {
      const query = await storage.getQuery(Number(req.params.id));
      if (!query) {
        return res.status(404).json({ message: 'Query not found' });
      }
      res.json(query);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}

// Background workflow function
async function processQueryWorkflow(queryId: number, topic: string, sliderValue: number) {
  try {
    await storage.updateQueryStatus(queryId, "processing_agents");

    // Run agents in parallel
    const [peerReview, popularCulture] = await Promise.all([
      getPeerReviewAnalysis(topic),
      getPopularCultureAnalysis(topic)
    ]);

    // Save agent responses
    await storage.addAgentResponse({
      queryId,
      agentType: "peer_review",
      content: peerReview
    });

    await storage.addAgentResponse({
      queryId,
      agentType: "popular_culture",
      content: popularCulture
    });

    await storage.updateQueryStatus(queryId, "synthesizing");

    // Run synthesis
    const finalAnswer = await getSynthesis(topic, peerReview, popularCulture, sliderValue);

    // Complete
    await storage.updateQueryStatus(queryId, "completed", finalAnswer);

  } catch (error) {
    console.error(`Workflow failed for query ${queryId}:`, error);
    await storage.updateQueryStatus(queryId, "failed", "An error occurred during processing.");
  }
}
