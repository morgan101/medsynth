import OpenAI from "openai";

// the integration blueprint sets these automatically
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function getPeerReviewAnalysis(topic: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        {
          role: "system",
          content: "You are a rigorous medical researcher agent. Your task is to search your knowledge base for peer-reviewed medical articles, clinical trials, and systematic reviews regarding the user's topic. Summarize the general scientific consensus. Use markdown for formatting, including bold text for key terms and bullet points for studies/findings. Be technical, precise, and cite types of studies where possible. Do not include anecdotal evidence. Focus purely on established medical science."
        },
        {
          role: "user",
          content: `Topic: ${topic}`
        }
      ],
      temperature: 0.3, // Lower temperature for more factual output
    });
    return response.choices[0].message.content || "No analysis generated.";
  } catch (error) {
    console.error("Peer review agent error:", error);
    return "Error generating peer review analysis.";
  }
}

export async function getPopularCultureAnalysis(topic: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        {
          role: "system",
          content: "You are a social sentiment analysis agent. Your task is to search your knowledge base for non-peer-reviewed sources, such as Reddit discussions, news articles, forums, and social media trends regarding the user's topic. Summarize the general public consensus, common beliefs, and anecdotal experiences. Use markdown for formatting, including bold text for popular opinions and bullet points for common anecdotes. Highlight what 'people are saying' even if it contradicts medical science."
        },
        {
          role: "user",
          content: `Topic: ${topic}`
        }
      ],
      temperature: 0.7, // Higher temperature for more varied/natural language
    });
    return response.choices[0].message.content || "No analysis generated.";
  } catch (error) {
    console.error("Popular culture agent error:", error);
    return "Error generating popular culture analysis.";
  }
}

export async function getSynthesis(
  topic: string, 
  peerReview: string, 
  popularCulture: string, 
  sliderValue: number
): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        {
          role: "system",
          content: `You are a Synthesis Agent. Your job is to combine two conflicting or complementary perspectives into a final answer. 
          
          You have two inputs:
          1. Peer-Reviewed Medical Consensus
          2. Public/Popular Consensus
          
          You also have a "Slider Value" from 0 to 100.
          - 0 means strictly adhere to the Peer-Reviewed Medical Consensus.
          - 100 means strictly adhere to the Public/Popular Consensus.
          - 50 means a balanced view, acknowledging both but weighting them equally.
          
          Your output should reflect this weight. If the slider is near 0, prioritize safety and scientific fact, maybe debunking myths. If the slider is near 100, prioritize user experience and common belief, perhaps validating feelings even if scientifically unproven (though still maintain safety warnings if dangerous).
          
          Use markdown for clear formatting, with sections and bold highlights for the final verdict.`
        },
        {
          role: "user",
          content: `Topic: ${topic}
          
          Peer Review Output:
          ${peerReview}
          
          Popular Culture Output:
          ${popularCulture}
          
          Slider Value: ${sliderValue}`
        }
      ],
    });
    return response.choices[0].message.content || "No synthesis generated.";
  } catch (error) {
    console.error("Synthesis agent error:", error);
    return "Error generating synthesis.";
  }
}
