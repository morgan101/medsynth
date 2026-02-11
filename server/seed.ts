import { db } from "./db";
import { queries, agentResponses } from "@shared/schema";

async function seed() {
  const existingQueries = await db.select().from(queries);
  if (existingQueries.length > 0) {
    console.log("Database already seeded");
    return;
  }

  // Sample Query 1: Completed
  const [q1] = await db.insert(queries).values({
    topic: "Is intermittent fasting effective for weight loss?",
    sliderValue: 50,
    status: "completed",
    finalAnswer: "Intermittent fasting is effective for weight loss, largely due to caloric restriction. Peer reviews highlight metabolic benefits but caution against eating disorders. Popular opinion strongly favors it for simplicity and mental clarity. A balanced view suggests it's a viable tool but not a magic bullet, with individual results varying based on adherence and diet quality.",
  }).returning();

  await db.insert(agentResponses).values([
    {
      queryId: q1.id,
      agentType: "peer_review",
      content: "Systematic reviews (e.g., Cochrane, JAMA) indicate IF is comparable to continuous calorie restriction for weight loss. Short-term metabolic benefits (insulin sensitivity) are observed. Long-term adherence data is mixed. Caution is advised for patients with diabetes or history of eating disorders.",
    },
    {
      queryId: q1.id,
      agentType: "popular_culture",
      content: "Viral trend with massive following. Influencers and anecdotal reports on Reddit (r/intermittentfasting) claim rapid weight loss, improved focus ('brain fog' removal), and better sleep. Some complaints about hunger pangs and social difficulty eating out.",
    }
  ]);

  // Sample Query 2: Processing (to show UI state)
  const [q2] = await db.insert(queries).values({
    topic: "Does blue light formatting affect sleep?",
    sliderValue: 20, // Lean towards science
    status: "synthesizing",
  }).returning();
    
    await db.insert(agentResponses).values([
    {
      queryId: q2.id,
      agentType: "peer_review",
      content: "Exposure to blue-enriched light emission from screens in the evening suppresses melatonin production and shifts circadian rhythms (Harvard Health, Nature). Clinical studies show increased latency to sleep onset.",
    },
    {
      queryId: q2.id,
      agentType: "popular_culture",
      content: "Widely accepted belief. 'Blue light glasses' are a huge market. People report headaches and eye strain, though some skepticism exists about whether the glasses actually work or if it's just placebo.",
    }
  ]);

  console.log("Seeding complete");
}

seed().catch(console.error);
