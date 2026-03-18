/**
 * Status Management Service
 * Handles candidate status transitions, workflow triggers, and tag management
 */

export class StatusManager {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  /**
   * Change candidate status and trigger associated workflows
   */
  async changeStatus(
    candidateId: number,
    newStatus: string,
    reason?: string,
    changedBy?: string,
    skipWorkflowTrigger = false
  ): Promise<{ success: boolean; workflowTriggered?: boolean; error?: string }> {
    try {
      // Get current candidate data
      const candidate = await this.db.prepare(`
        SELECT * FROM candidates WHERE id = ?
      `).bind(candidateId).first() as any;

      if (!candidate) {
        return { success: false, error: 'Candidate not found' };
      }

      const oldStatus = candidate.ats_status;

      // Validate new status exists
      const statusDef = await this.db.prepare(`
        SELECT * FROM candidate_statuses WHERE status_code = ?
      `).bind(newStatus).first() as any;

      if (!statusDef) {
        return { success: false, error: 'Invalid status code' };
      }

      // Update candidate status
      await this.db.prepare(`
        UPDATE candidates
        SET ats_status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).bind(newStatus, candidateId).run();

      // Record status history
      await this.db.prepare(`
        INSERT INTO candidate_status_history (
          candidate_id, from_status, to_status, reason, changed_by, created_at
        ) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `).bind(
        candidateId,
        oldStatus || null,
        newStatus,
        reason || null,
        changedBy || 'system'
      ).run();

      // Manage tags based on status
      await this.updateStatusTags(candidateId, newStatus, oldStatus);

      // Trigger workflow if configured and not skipped
      let workflowTriggered = false;
      if (!skipWorkflowTrigger) {
        workflowTriggered = await this.triggerStatusWorkflow(
          candidateId,
          newStatus,
          oldStatus
        );
      }

      return {
        success: true,
        workflowTriggered
      };
    } catch (error: any) {
      console.error('Error changing candidate status:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Update tags when status changes
   */
  private async updateStatusTags(
    candidateId: number,
    newStatus: string,
    oldStatus: string | null
  ): Promise<void> {
    try {
      // Get or create tag for new status
      let tag = await this.db.prepare(`
        SELECT id FROM candidate_tags WHERE name = ?
      `).bind(newStatus).first() as any;

      if (!tag) {
        // Create tag with status-based color
        const color = this.getStatusColor(newStatus);
        const result = await this.db.prepare(`
          INSERT INTO candidate_tags (name, color, description, created_at, updated_at)
          VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `).bind(
          newStatus,
          color,
          `Auto-created for status: ${newStatus}`
        ).run();
        tag = { id: result.meta.last_row_id };
      }

      // Remove old status tag if exists
      if (oldStatus) {
        const oldTag = await this.db.prepare(`
          SELECT id FROM candidate_tags WHERE name = ?
        `).bind(oldStatus).first() as any;

        if (oldTag) {
          await this.db.prepare(`
            DELETE FROM candidate_tag_assignments
            WHERE candidate_id = ? AND tag_id = ?
          `).bind(candidateId, oldTag.id).run();
        }
      }

      // Add new status tag
      await this.db.prepare(`
        INSERT OR IGNORE INTO candidate_tag_assignments (
          candidate_id, tag_id, assigned_by, assigned_at, created_at, updated_at
        ) VALUES (?, ?, 'system', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `).bind(candidateId, tag.id).run();
    } catch (error) {
      console.error('Error updating status tags:', error);
      // Don't fail the status change if tag update fails
    }
  }

  /**
   * Get color for status
   */
  private getStatusColor(status: string): string {
    if (status.includes('candidate')) return '#6b7280'; // Gray
    if (status.includes('applicant')) return '#3b82f6'; // Blue
    if (status.includes('interview1')) return '#8b5cf6'; // Purple
    if (status.includes('interview2')) return '#a855f7'; // Purple
    if (status.includes('orientation')) return '#f59e0b'; // Orange
    if (status.includes('new-hire') || status.includes('active')) return '#10b981'; // Green
    if (status.includes('termination') || status.includes('NoShow') || status.includes('TBNT')) return '#ef4444'; // Red
    return '#6b7280'; // Default gray
  }

  /**
   * Trigger workflow based on status change
   */
  private async triggerStatusWorkflow(
    candidateId: number,
    newStatus: string,
    oldStatus: string | null
  ): Promise<boolean> {
    try {
      // Find active workflows triggered by this status change
      const workflows = await this.db.prepare(`
        SELECT * FROM workflow_templates
        WHERE is_active = 1
        AND (
          trigger_event = ?
          OR trigger_event = 'candidate_status_changed'
          OR trigger_event = 'any_status_change'
        )
      `).bind(`status_changed_to_${newStatus}`).all();

      if (!workflows.results || workflows.results.length === 0) {
        return false;
      }

      // Create workflow execution for each matching workflow
      for (const workflow of workflows.results as any[]) {
        await this.db.prepare(`
          INSERT INTO workflow_executions (
            workflow_id,
            entity_type,
            entity_id,
            status,
            execution_data,
            started_at,
            created_at,
            updated_at
          ) VALUES (?, 'candidate', ?, 'pending', ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `).bind(
          workflow.id,
          candidateId,
          JSON.stringify({
            newStatus,
            oldStatus,
            triggeredBy: 'status_change'
          })
        ).run();

        // Update workflow execution count
        await this.db.prepare(`
          UPDATE workflow_templates
          SET execution_count = execution_count + 1,
              last_executed_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).bind(workflow.id).run();
      }

      return true;
    } catch (error) {
      console.error('Error triggering status workflow:', error);
      return false;
    }
  }

  /**
   * Get candidate's current status info
   */
  async getStatusInfo(candidateId: number): Promise<any> {
    const candidate = await this.db.prepare(`
      SELECT c.*, cs.status_name, cs.status_category, cs.is_terminal, cs.portal_access
      FROM candidates c
      LEFT JOIN candidate_statuses cs ON c.ats_status = cs.status_code
      WHERE c.id = ?
    `).bind(candidateId).first();

    return candidate;
  }

  /**
   * Get status history for a candidate
   */
  async getStatusHistory(candidateId: number): Promise<any[]> {
    const history = await this.db.prepare(`
      SELECT * FROM candidate_status_history
      WHERE candidate_id = ?
      ORDER BY created_at DESC
    `).bind(candidateId).all();

    return history.results || [];
  }

  /**
   * Get all available statuses
   */
  async getAllStatuses(): Promise<any[]> {
    const statuses = await this.db.prepare(`
      SELECT * FROM candidate_statuses
      ORDER BY display_order, status_name
    `).all();

    return statuses.results || [];
  }

  /**
   * Get candidates by status
   */
  async getCandidatesByStatus(status: string): Promise<any[]> {
    const candidates = await this.db.prepare(`
      SELECT c.*, cs.status_name, cs.status_category
      FROM candidates c
      LEFT JOIN candidate_statuses cs ON c.ats_status = cs.status_code
      WHERE c.ats_status = ?
      ORDER BY c.updated_at DESC
    `).bind(status).all();

    return candidates.results || [];
  }

  /**
   * Get portal access level for candidate
   */
  async getPortalAccess(candidateId: number): Promise<string> {
    const candidate = await this.db.prepare(`
      SELECT cs.portal_access
      FROM candidates c
      LEFT JOIN candidate_statuses cs ON c.ats_status = cs.status_code
      WHERE c.id = ?
    `).bind(candidateId).first() as any;

    return candidate?.portal_access || 'none';
  }

  /**
   * Bulk status change
   */
  async bulkChangeStatus(
    candidateIds: number[],
    newStatus: string,
    reason?: string,
    changedBy?: string
  ): Promise<{ success: number; failed: number; errors: string[] }> {
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const candidateId of candidateIds) {
      const result = await this.changeStatus(candidateId, newStatus, reason, changedBy);
      if (result.success) {
        success++;
      } else {
        failed++;
        errors.push(`Candidate ${candidateId}: ${result.error}`);
      }
    }

    return { success, failed, errors };
  }
}
