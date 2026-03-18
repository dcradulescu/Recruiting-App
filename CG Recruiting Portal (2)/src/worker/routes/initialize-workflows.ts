import { Hono } from "hono";
import { initializeStatusWorkflows } from "../services/workflow-templates";

const app = new Hono<{ Bindings: Env }>();

// Initialize status-based workflows
app.post("/initialize-status-workflows", async (c) => {
  try {
    await initializeStatusWorkflows(c.env.DB);
    return c.json({ 
      success: true,
      message: "Status workflows initialized successfully" 
    });
  } catch (error: any) {
    console.error("Error initializing workflows:", error);
    return c.json({ 
      error: error.message,
      success: false 
    }, 500);
  }
});

export default app;
