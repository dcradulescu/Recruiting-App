import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get all workflow templates
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    
    const workflows = await db.prepare(`
      SELECT 
        w.*,
        COUNT(DISTINCT s.id) as step_count,
        COUNT(DISTINCT e.id) as execution_count
      FROM workflow_templates w
      LEFT JOIN workflow_steps s ON w.id = s.workflow_id AND s.is_active = 1
      LEFT JOIN workflow_executions e ON w.id = e.workflow_id
      GROUP BY w.id
      ORDER BY w.category, w.name
    `).all();

    return c.json({ workflows: workflows.results });
  } catch (error: any) {
    console.error("Error fetching workflows:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single workflow with steps
app.get("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    
    const workflow = await db.prepare(`
      SELECT * FROM workflow_templates WHERE id = ?
    `).bind(id).first();

    if (!workflow) {
      return c.json({ error: "Workflow not found" }, 404);
    }

    const steps = await db.prepare(`
      SELECT * FROM workflow_steps
      WHERE workflow_id = ?
      ORDER BY step_order
    `).bind(id).all();

    return c.json({ 
      workflow,
      steps: steps.results 
    });
  } catch (error: any) {
    console.error("Error fetching workflow:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create new workflow
app.post("/", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();

    const result = await db.prepare(`
      INSERT INTO workflow_templates (
        name, description, workflow_type, trigger_event,
        is_template, category, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      body.name,
      body.description || null,
      body.workflowType || 'automation',
      body.triggerEvent,
      body.isTemplate ? 1 : 0,
      body.category || null,
      body.isActive !== false ? 1 : 0
    ).run();

    const workflowId = result.meta.last_row_id;

    // Create initial steps if provided
    if (body.steps && Array.isArray(body.steps)) {
      for (let i = 0; i < body.steps.length; i++) {
        const step = body.steps[i];
        await db.prepare(`
          INSERT INTO workflow_steps (
            workflow_id, step_order, step_type, step_name,
            action_type, action_config, condition_config, delay_config
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          workflowId,
          i + 1,
          step.stepType,
          step.stepName,
          step.actionType,
          step.actionConfig ? JSON.stringify(step.actionConfig) : null,
          step.conditionConfig ? JSON.stringify(step.conditionConfig) : null,
          step.delayConfig ? JSON.stringify(step.delayConfig) : null
        ).run();
      }
    }

    return c.json({ 
      success: true, 
      id: workflowId 
    }, 201);
  } catch (error: any) {
    console.error("Error creating workflow:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update workflow
app.put("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const body = await c.req.json();

    await db.prepare(`
      UPDATE workflow_templates
      SET name = ?, description = ?, workflow_type = ?,
          trigger_event = ?, is_template = ?, category = ?,
          is_active = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      body.name,
      body.description || null,
      body.workflowType || 'automation',
      body.triggerEvent,
      body.isTemplate ? 1 : 0,
      body.category || null,
      body.isActive !== false ? 1 : 0,
      id
    ).run();

    // Update steps if provided
    if (body.steps && Array.isArray(body.steps)) {
      // Delete existing steps
      await db.prepare("DELETE FROM workflow_steps WHERE workflow_id = ?")
        .bind(id)
        .run();

      // Insert updated steps
      for (let i = 0; i < body.steps.length; i++) {
        const step = body.steps[i];
        await db.prepare(`
          INSERT INTO workflow_steps (
            workflow_id, step_order, step_type, step_name,
            action_type, action_config, condition_config, delay_config
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          id,
          i + 1,
          step.stepType,
          step.stepName,
          step.actionType,
          step.actionConfig ? JSON.stringify(step.actionConfig) : null,
          step.conditionConfig ? JSON.stringify(step.conditionConfig) : null,
          step.delayConfig ? JSON.stringify(step.delayConfig) : null
        ).run();
      }
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating workflow:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete workflow
app.delete("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    // Delete steps first
    await db.prepare("DELETE FROM workflow_steps WHERE workflow_id = ?")
      .bind(id)
      .run();

    // Delete workflow
    await db.prepare("DELETE FROM workflow_templates WHERE id = ?")
      .bind(id)
      .run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting workflow:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Toggle workflow active status
app.post("/:id/toggle", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare(`
      UPDATE workflow_templates
      SET is_active = NOT is_active,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error toggling workflow:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Execute workflow manually
app.post("/:id/execute", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const body = await c.req.json();

    // Create execution record
    const result = await db.prepare(`
      INSERT INTO workflow_executions (
        workflow_id, entity_type, entity_id, status, execution_data
      ) VALUES (?, ?, ?, 'running', ?)
    `).bind(
      id,
      body.entityType || null,
      body.entityId || null,
      body.executionData ? JSON.stringify(body.executionData) : null
    ).run();

    const executionId = result.meta.last_row_id;

    // Get workflow steps
    const steps = await db.prepare(`
      SELECT * FROM workflow_steps
      WHERE workflow_id = ? AND is_active = 1
      ORDER BY step_order
    `).bind(id).all();

    // Execute steps (simplified - real implementation would be async/scheduled)
    for (const step of steps.results as any[]) {
      await db.prepare(`
        INSERT INTO workflow_step_logs (
          execution_id, step_id, status, started_at,
          input_data, output_data
        ) VALUES (?, ?, ?, CURRENT_TIMESTAMP, ?, ?)
      `).bind(
        executionId,
        step.id,
        'completed',
        JSON.stringify({ entityType: body.entityType, entityId: body.entityId }),
        JSON.stringify({ stepType: step.step_type, actionType: step.action_type })
      ).run();
    }

    // Mark execution as completed
    await db.prepare(`
      UPDATE workflow_executions
      SET status = 'completed', completed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(executionId).run();

    return c.json({ 
      success: true,
      executionId 
    });
  } catch (error: any) {
    console.error("Error executing workflow:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get workflow executions
app.get("/:id/executions", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    
    const executions = await db.prepare(`
      SELECT * FROM workflow_executions
      WHERE workflow_id = ?
      ORDER BY created_at DESC
      LIMIT 50
    `).bind(id).all();

    return c.json({ executions: executions.results });
  } catch (error: any) {
    console.error("Error fetching executions:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Duplicate workflow as template
app.post("/:id/duplicate", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    
    // Get original workflow
    const original = await db.prepare(`
      SELECT * FROM workflow_templates WHERE id = ?
    `).bind(id).first() as any;

    if (!original) {
      return c.json({ error: "Workflow not found" }, 404);
    }

    // Create duplicate
    const result = await db.prepare(`
      INSERT INTO workflow_templates (
        name, description, workflow_type, trigger_event,
        is_template, category, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      `${original.name} (Copy)`,
      original.description,
      original.workflow_type,
      original.trigger_event,
      0, // Not a template by default
      original.category,
      0 // Inactive by default
    ).run();

    const newWorkflowId = result.meta.last_row_id;

    // Copy steps
    const steps = await db.prepare(`
      SELECT * FROM workflow_steps
      WHERE workflow_id = ?
      ORDER BY step_order
    `).bind(id).all();

    for (const step of steps.results as any[]) {
      await db.prepare(`
        INSERT INTO workflow_steps (
          workflow_id, step_order, step_type, step_name,
          action_type, action_config, condition_config, delay_config
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        newWorkflowId,
        step.step_order,
        step.step_type,
        step.step_name,
        step.action_type,
        step.action_config,
        step.condition_config,
        step.delay_config
      ).run();
    }

    return c.json({ 
      success: true,
      id: newWorkflowId 
    });
  } catch (error: any) {
    console.error("Error duplicating workflow:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
