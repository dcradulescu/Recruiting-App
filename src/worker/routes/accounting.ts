import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get all accounting settings
app.get("/accounting/settings", async (c) => {
  try {
    const db = c.env.DB;
    const result = await db.prepare("SELECT * FROM accounting_settings ORDER BY setting_key").all();
    
    return c.json({ settings: result.results });
  } catch (error: any) {
    console.error("Error fetching settings:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update accounting setting
app.put("/accounting/settings/:key", async (c) => {
  try {
    const db = c.env.DB;
    const key = c.req.param("key");
    const { value } = await c.req.json();

    await db.prepare(`
      UPDATE accounting_settings 
      SET setting_value = ?, updated_at = datetime('now')
      WHERE setting_key = ?
    `).bind(value, key).run();

    return c.json({ message: "Setting updated successfully" });
  } catch (error: any) {
    console.error("Error updating setting:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get caregiver pay rates
app.get("/accounting/pay-rates/:caregiverId", async (c) => {
  try {
    const db = c.env.DB;
    const caregiverId = c.req.param("caregiverId");

    const result = await db.prepare(`
      SELECT * FROM caregiver_pay_rates 
      WHERE caregiver_id = ? 
      ORDER BY effective_date DESC
    `).bind(caregiverId).all();
    
    return c.json({ rates: result.results });
  } catch (error: any) {
    console.error("Error fetching pay rates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create caregiver pay rate
app.post("/accounting/pay-rates", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();

    const result = await db.prepare(`
      INSERT INTO caregiver_pay_rates (
        caregiver_id, shift_type, hourly_rate, effective_date, end_date, notes
      ) VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      body.caregiverId,
      body.shiftType,
      body.hourlyRate,
      body.effectiveDate,
      body.endDate || null,
      body.notes || null
    ).run();

    return c.json({ 
      id: result.meta.last_row_id,
      message: "Pay rate created successfully" 
    }, 201);
  } catch (error: any) {
    console.error("Error creating pay rate:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Calculate shift pay
app.post("/accounting/calculate-pay", async (c) => {
  try {
    const db = c.env.DB;
    const { shiftId } = await c.req.json();

    // Get shift details
    const shift = await db.prepare(`
      SELECT s.*, 
             te.clock_in_time, te.clock_out_time, te.mileage,
             c.hourly_rate as caregiver_default_rate
      FROM shifts s
      LEFT JOIN time_entries te ON s.id = te.shift_id
      LEFT JOIN caregivers c ON s.caregiver_id = c.id
      WHERE s.id = ?
    `).bind(shiftId).first();

    if (!shift) {
      return c.json({ error: "Shift not found" }, 404);
    }

    // Get accounting settings
    const settingsResult = await db.prepare("SELECT * FROM accounting_settings").all();
    const settings: any = {};
    settingsResult.results.forEach((s: any) => {
      settings[s.setting_key] = s.setting_type === 'decimal' ? parseFloat(s.setting_value) : parseInt(s.setting_value);
    });

    // Calculate hours
    let paidHours = 0;
    if (shift.paid_hours_override) {
      paidHours = parseFloat(String(shift.paid_hours_override));
    } else if (shift.clock_in_time && shift.clock_out_time) {
      const start = new Date(String(shift.clock_in_time));
      const end = new Date(String(shift.clock_out_time));
      paidHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      
      // Apply rounding
      const roundingMinutes = settings.time_rounding_minutes || 15;
      const roundingHours = roundingMinutes / 60;
      paidHours = Math.round(paidHours / roundingHours) * roundingHours;
    } else {
      const start = new Date(String(shift.start_time));
      const end = new Date(String(shift.end_time));
      paidHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    }

    // Get applicable pay rate
    let payRate = 0;
    if (shift.pay_rate_override) {
      payRate = parseFloat(String(shift.pay_rate_override));
    } else if (shift.hourly_rate) {
      payRate = parseFloat(String(shift.hourly_rate));
    } else if (shift.caregiver_default_rate) {
      payRate = parseFloat(String(shift.caregiver_default_rate));
    } else {
      payRate = settings.regular_pay_rate || 15.00;
    }

    // Apply multipliers
    if (shift.is_overtime) {
      payRate *= settings.overtime_multiplier || 1.5;
    }
    if (shift.is_weekend) {
      payRate *= settings.weekend_multiplier || 1.25;
    }
    if (shift.is_couple_care) {
      payRate *= settings.couple_care_multiplier || 1.15;
    }

    // Calculate pay
    const basePay = paidHours * payRate;

    // Calculate travel pay
    let travelPay = 0;
    if (shift.travel_time_minutes) {
      const travelHours = Number(shift.travel_time_minutes) / 60;
      const travelRate = settings.travel_time_pay_rate || 12.00;
      travelPay = travelHours * travelRate;
    }

    // Calculate mileage reimbursement
    let mileageReimbursement = 0;
    const totalMiles = (parseFloat(String(shift.travel_miles || 0))) + (parseFloat(String(shift.errand_miles || 0)));
    if (totalMiles > 0) {
      const mileageRate = settings.mileage_rate || 0.655;
      mileageReimbursement = totalMiles * mileageRate;
    }

    const totalPay = basePay + travelPay + mileageReimbursement;

    return c.json({
      shiftId,
      paidHours,
      payRate,
      basePay,
      travelPay,
      mileageReimbursement,
      totalPay,
      breakdown: {
        isOvertime: shift.is_overtime === 1,
        isWeekend: shift.is_weekend === 1,
        isCoupleCare: shift.is_couple_care === 1,
        travelMinutes: shift.travel_time_minutes || 0,
        travelMiles: shift.travel_miles || 0,
        errandMiles: shift.errand_miles || 0
      }
    });
  } catch (error: any) {
    console.error("Error calculating pay:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update shift overrides
app.put("/accounting/shift-overrides/:shiftId", async (c) => {
  try {
    const db = c.env.DB;
    const shiftId = c.req.param("shiftId");
    const body = await c.req.json();

    const updates: string[] = [];
    const values: any[] = [];

    if (body.paidHoursOverride !== undefined) {
      updates.push("paid_hours_override = ?");
      values.push(body.paidHoursOverride);
    }
    if (body.billedHoursOverride !== undefined) {
      updates.push("billed_hours_override = ?");
      values.push(body.billedHoursOverride);
    }
    if (body.payRateOverride !== undefined) {
      updates.push("pay_rate_override = ?");
      values.push(body.payRateOverride);
    }
    if (body.billRateOverride !== undefined) {
      updates.push("bill_rate_override = ?");
      values.push(body.billRateOverride);
    }
    if (body.travelMiles !== undefined) {
      updates.push("travel_miles = ?");
      values.push(body.travelMiles);
    }
    if (body.errandMiles !== undefined) {
      updates.push("errand_miles = ?");
      values.push(body.errandMiles);
    }
    if (body.isOvertime !== undefined) {
      updates.push("is_overtime = ?");
      values.push(body.isOvertime ? 1 : 0);
    }
    if (body.isWeekend !== undefined) {
      updates.push("is_weekend = ?");
      values.push(body.isWeekend ? 1 : 0);
    }
    if (body.isCoupleCare !== undefined) {
      updates.push("is_couple_care = ?");
      values.push(body.isCoupleCare ? 1 : 0);
    }

    if (updates.length === 0) {
      return c.json({ error: "No fields to update" }, 400);
    }

    updates.push("updated_at = datetime('now')");
    values.push(shiftId);

    await db.prepare(`
      UPDATE shifts 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ message: "Overrides updated successfully" });
  } catch (error: any) {
    console.error("Error updating overrides:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create payroll export
app.post("/accounting/payroll-export", async (c) => {
  try {
    const db = c.env.DB;
    const { startDate, endDate, exportType, exportFormat } = await c.req.json();

    // Get shifts for the period
    const shifts = await db.prepare(`
      SELECT s.*, 
             te.clock_in_time, te.clock_out_time,
             c.first_name as caregiver_first_name, c.last_name as caregiver_last_name, c.employee_id
      FROM shifts s
      LEFT JOIN time_entries te ON s.id = te.shift_id
      LEFT JOIN caregivers c ON s.caregiver_id = c.id
      WHERE s.start_time >= ? AND s.end_time <= ?
        AND s.status = 'completed'
        AND s.caregiver_id IS NOT NULL
        AND s.payroll_export_id IS NULL
      ORDER BY c.id, s.start_time
    `).bind(startDate, endDate).all();

    const totalShifts = shifts.results.length;
    let totalHours = 0;
    let totalPay = 0;

    // Get accounting settings for calculations
    const settingsResult = await db.prepare("SELECT * FROM accounting_settings").all();
    const settings: any = {};
    settingsResult.results.forEach((s: any) => {
      settings[s.setting_key] = s.setting_type === 'decimal' ? parseFloat(s.setting_value) : parseInt(s.setting_value);
    });

    // Calculate hours and pay for each shift
    for (const shift of shifts.results as any[]) {
      let paidHours = 0;
      
      if (shift.paid_hours_override) {
        paidHours = parseFloat(String(shift.paid_hours_override));
      } else if (shift.clock_in_time && shift.clock_out_time) {
        const start = new Date(String(shift.clock_in_time));
        const end = new Date(String(shift.clock_out_time));
        paidHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        
        // Apply rounding
        const roundingMinutes = settings.time_rounding_minutes || 15;
        const roundingHours = roundingMinutes / 60;
        paidHours = Math.round(paidHours / roundingHours) * roundingHours;
      } else if (shift.start_time && shift.end_time) {
        const start = new Date(String(shift.start_time));
        const end = new Date(String(shift.end_time));
        paidHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      }

      // Get applicable pay rate
      let payRate = 0;
      if (shift.pay_rate_override) {
        payRate = parseFloat(String(shift.pay_rate_override));
      } else if (shift.hourly_rate) {
        payRate = parseFloat(String(shift.hourly_rate));
      } else {
        payRate = settings.regular_pay_rate || 15.00;
      }

      // Apply multipliers
      if (shift.is_overtime) {
        payRate *= settings.overtime_multiplier || 1.5;
      }
      if (shift.is_weekend) {
        payRate *= settings.weekend_multiplier || 1.25;
      }
      if (shift.is_couple_care) {
        payRate *= settings.couple_care_multiplier || 1.15;
      }

      const basePay = paidHours * payRate;

      // Calculate travel pay
      let travelPay = 0;
      if (shift.travel_time_minutes) {
        const travelHours = Number(shift.travel_time_minutes) / 60;
        const travelRate = settings.travel_time_pay_rate || 12.00;
        travelPay = travelHours * travelRate;
      }

      // Calculate mileage reimbursement
      let mileageReimbursement = 0;
      const totalMiles = (parseFloat(String(shift.travel_miles || 0))) + (parseFloat(String(shift.errand_miles || 0)));
      if (totalMiles > 0) {
        const mileageRate = settings.mileage_rate || 0.655;
        mileageReimbursement = totalMiles * mileageRate;
      }

      const shiftPay = basePay + travelPay + mileageReimbursement;
      totalHours += paidHours;
      totalPay += shiftPay;
    }
    
    const exportId = `EXPORT_${Date.now()}`;

    const result = await db.prepare(`
      INSERT INTO payroll_exports (
        export_type, export_format, start_date, end_date, 
        total_shifts, total_hours, total_pay, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'completed')
    `).bind(
      exportType,
      exportFormat,
      startDate,
      endDate,
      totalShifts,
      totalHours,
      totalPay
    ).run();

    // Mark shifts as exported
    await db.prepare(`
      UPDATE shifts 
      SET payroll_export_id = ?, payroll_exported_at = datetime('now')
      WHERE start_time >= ? AND end_time <= ?
        AND status = 'completed'
        AND caregiver_id IS NOT NULL
        AND payroll_export_id IS NULL
    `).bind(exportId, startDate, endDate).run();

    return c.json({
      id: result.meta.last_row_id,
      exportId,
      totalShifts,
      message: "Payroll export created successfully"
    }, 201);
  } catch (error: any) {
    console.error("Error creating payroll export:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
