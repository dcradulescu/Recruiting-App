import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import OpenAI from "openai";

const app = new Hono<{ Bindings: Env }>();

const GenerateJobSchema = z.object({
  jobTitle: z.string().min(1),
  employmentType: z.string().optional(),
  location: z.string().optional(),
  payRange: z.string().optional(),
  keyRequirements: z.array(z.string()).optional(),
  companyInfo: z.string().optional(),
  tone: z.enum(['professional', 'friendly', 'exciting', 'compassionate']).default('professional')
});

const CompetitorAnalysisSchema = z.object({
  jobTitle: z.string().min(1),
  location: z.string().optional(),
  industry: z.string().optional()
});

// Generate job description using AI
app.post("/ai/generate-job-description", zValidator("json", GenerateJobSchema), async (c) => {
  try {
    const { jobTitle, employmentType, location, payRange, keyRequirements, companyInfo, tone } = c.req.valid("json");
    
    if (!c.env.OPENAI_API_KEY) {
      return c.json({ error: "OpenAI API key not configured" }, 500);
    }

    const client = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY
    });

    let userPrompt = `Generate a compelling job description for a ${jobTitle} position`;
    
    if (employmentType) userPrompt += ` (${employmentType})`;
    if (location) userPrompt += ` in ${location}`;
    userPrompt += `.`;
    
    if (payRange) userPrompt += ` The pay range is ${payRange}.`;
    if (keyRequirements && keyRequirements.length > 0) {
      userPrompt += ` Key requirements include: ${keyRequirements.join(', ')}.`;
    }
    if (companyInfo) {
      userPrompt += ` Company background: ${companyInfo}.`;
    }

    const toneInstructions = {
      professional: "Use a professional and formal tone appropriate for healthcare positions.",
      friendly: "Use a warm, welcoming tone that emphasizes work-life balance and team culture.",
      exciting: "Use an energetic, enthusiastic tone that highlights growth opportunities.",
      compassionate: "Use a caring, empathetic tone that emphasizes the impact of the role."
    };

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an expert at writing compelling job descriptions for healthcare and caregiving positions. ${toneInstructions[tone]} Structure the description with clear sections: Overview, Responsibilities, Requirements, Benefits. Make it engaging and informative.`
        },
        {
          role: "user",
          content: userPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    const generatedDescription = response.choices[0].message.content;

    return c.json({
      success: true,
      description: generatedDescription,
      tokensUsed: response.usage?.total_tokens || 0
    });

  } catch (error: any) {
    console.error("Error generating job description:", error);
    return c.json({ error: error.message || "Failed to generate description" }, 500);
  }
});

// Analyze competitor pay and benefits
app.post("/ai/analyze-competitors", zValidator("json", CompetitorAnalysisSchema), async (c) => {
  try {
    const { jobTitle, location, industry } = c.req.valid("json");
    
    if (!c.env.OPENAI_API_KEY) {
      return c.json({ error: "OpenAI API key not configured" }, 500);
    }

    const client = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY
    });

    let prompt = `Analyze typical compensation and benefits for ${jobTitle} positions`;
    if (location) prompt += ` in ${location}`;
    if (industry) prompt += ` within the ${industry} industry`;
    prompt += `. Provide realistic market data including:
1. Typical hourly/salary ranges (low, mid, high)
2. Common benefits packages
3. Signing bonuses or incentives
4. Shift differentials if applicable
5. Growth opportunities

Be specific and realistic based on current market conditions.`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a healthcare recruitment compensation analyst. Provide realistic, current market data for compensation and benefits. Focus on CNA, caregiving, and healthcare support roles."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.5,
      max_tokens: 800
    });

    const analysis = response.choices[0].message.content;

    return c.json({
      success: true,
      analysis,
      tokensUsed: response.usage?.total_tokens || 0
    });

  } catch (error: any) {
    console.error("Error analyzing competitors:", error);
    return c.json({ error: error.message || "Failed to analyze competitors" }, 500);
  }
});

// Improve existing job description
app.post("/ai/improve-description", zValidator("json", z.object({
  currentDescription: z.string().min(10),
  focusAreas: z.array(z.string()).optional()
})), async (c) => {
  try {
    const { currentDescription, focusAreas } = c.req.valid("json");
    
    if (!c.env.OPENAI_API_KEY) {
      return c.json({ error: "OpenAI API key not configured" }, 500);
    }

    const client = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY
    });

    let prompt = `Improve this job description to make it more compelling and effective:\n\n${currentDescription}`;
    
    if (focusAreas && focusAreas.length > 0) {
      prompt += `\n\nFocus particularly on: ${focusAreas.join(', ')}.`;
    }

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert job description writer. Improve the given description by making it more engaging, clear, and appealing to candidates. Keep the same basic information but enhance the presentation, structure, and language."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    const improvedDescription = response.choices[0].message.content;

    return c.json({
      success: true,
      description: improvedDescription,
      tokensUsed: response.usage?.total_tokens || 0
    });

  } catch (error: any) {
    console.error("Error improving description:", error);
    return c.json({ error: error.message || "Failed to improve description" }, 500);
  }
});

export default app;
