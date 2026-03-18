import { Hono } from "hono";
import { StatusManager } from "../services/status-manager";

const app = new Hono<{ Bindings: Env }>();

// Get all available statuses
app.get("/statuses", async (c) => {
  try {
    const statusManager = new StatusManager(c.env.DB);
    const statuses = await statusManager.getAllStatuses();
    return c.json({ statuses });
  } catch (error: any) {
    console.error("Error fetching statuses:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get candidate status info
app.get("/:candidateId/status", async (c) => {
  try {
    const candidateId = parseInt(c.req.param("candidateId"));
    const statusManager = new StatusManager(c.env.DB);
    
    const info = await statusManager.getStatusInfo(candidateId);
    const history = await statusManager.getStatusHistory(candidateId);
    
    return c.json({ 
      currentStatus: info,
      history 
    });
  } catch (error: any) {
    console.error("Error fetching candidate status:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Change candidate status
app.post("/:candidateId/status", async (c) => {
  try {
    const candidateId = parseInt(c.req.param("candidateId"));
    const { status, reason, changedBy } = await c.req.json();
    
    if (!status) {
      return c.json({ error: "Status is required" }, 400);
    }
    
    const statusManager = new StatusManager(c.env.DB);
    const result = await statusManager.changeStatus(
      candidateId,
      status,
      reason,
      changedBy
    );
    
    if (!result.success) {
      return c.json({ error: result.error }, 400);
    }
    
    return c.json({ 
      success: true,
      workflowTriggered: result.workflowTriggered 
    });
  } catch (error: any) {
    console.error("Error changing candidate status:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get status history
app.get("/:candidateId/status-history", async (c) => {
  try {
    const candidateId = parseInt(c.req.param("candidateId"));
    const statusManager = new StatusManager(c.env.DB);
    
    const history = await statusManager.getStatusHistory(candidateId);
    
    return c.json({ history });
  } catch (error: any) {
    console.error("Error fetching status history:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get candidates by status
app.get("/by-status/:status", async (c) => {
  try {
    const status = c.req.param("status");
    const statusManager = new StatusManager(c.env.DB);
    
    const candidates = await statusManager.getCandidatesByStatus(status);
    
    return c.json({ candidates });
  } catch (error: any) {
    console.error("Error fetching candidates by status:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Bulk status change
app.post("/bulk-status-change", async (c) => {
  try {
    const { candidateIds, status, reason, changedBy } = await c.req.json();
    
    if (!candidateIds || !Array.isArray(candidateIds) || candidateIds.length === 0) {
      return c.json({ error: "candidateIds array is required" }, 400);
    }
    
    if (!status) {
      return c.json({ error: "status is required" }, 400);
    }
    
    const statusManager = new StatusManager(c.env.DB);
    const result = await statusManager.bulkChangeStatus(
      candidateIds,
      status,
      reason,
      changedBy
    );
    
    return c.json(result);
  } catch (error: any) {
    console.error("Error bulk changing status:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get portal access level
app.get("/:candidateId/portal-access", async (c) => {
  try {
    const candidateId = parseInt(c.req.param("candidateId"));
    const statusManager = new StatusManager(c.env.DB);
    
    const access = await statusManager.getPortalAccess(candidateId);
    
    return c.json({ access });
  } catch (error: any) {
    console.error("Error fetching portal access:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
