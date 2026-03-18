import { Hono } from "hono";
import { JSONStorage } from "../utils/json-storage";

const app = new Hono<{ Bindings: Env }>();

// ============================================================================
// GET /api/clients - List all clients
// ============================================================================
app.get("/clients", async (c) => {
  try {
    const { status, search, limit = "50", offset = "0" } = c.req.query();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    let clients = await storage.query<any>("clients", (record) => {
      if (status && record.status !== status) return false;
      if (search) {
        const searchLower = search.toLowerCase();
        const matches = 
          record.first_name?.toLowerCase().includes(searchLower) ||
          record.last_name?.toLowerCase().includes(searchLower) ||
          record.email?.toLowerCase().includes(searchLower);
        if (!matches) return false;
      }
      return true;
    });
    
    // Apply pagination
    const offsetNum = parseInt(offset);
    const limitNum = parseInt(limit);
    clients = clients.slice(offsetNum, offsetNum + limitNum);
    
    const formattedClients = clients.map((row: any) => ({
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      preferredName: row.preferred_name,
      email: row.email,
      phone: row.phone,
      birthDate: row.birth_date,
      gender: row.gender,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
    
    return c.json({ clients: formattedClients, total: formattedClients.length });
  } catch (error: any) {
    console.error("Error fetching clients:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// GET /api/clients/:id - Get client profile
// ============================================================================
app.get("/clients/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const clientResult = await storage.getById("clients", id);
    
    if (!clientResult) {
      return c.json({ error: "Client not found" }, 404);
    }
    
    const addresses = await storage.query("client_addresses", (r: any) => r.client_id === id);
    const contacts = await storage.query("client_contacts", (r: any) => r.client_id === id);
    const careNeeds = await storage.query("client_care_needs", (r: any) => r.client_id === id);
    const medicalInfoList = await storage.query("client_medical_info", (r: any) => r.client_id === id);
    const notes = await storage.query("client_notes", (r: any) => r.client_id === id);
    
    const client = {
      id: clientResult.id,
      firstName: clientResult.first_name,
      lastName: clientResult.last_name,
      preferredName: clientResult.preferred_name,
      email: clientResult.email,
      phone: clientResult.phone,
      birthDate: clientResult.birth_date,
      gender: clientResult.gender,
      status: clientResult.status,
      createdAt: clientResult.created_at,
      updatedAt: clientResult.updated_at,
    };
    
    const profile = {
      client,
      addresses: addresses.map((row: any) => ({
        id: row.id,
        clientId: row.client_id,
        address1: row.address_1,
        address2: row.address_2,
        city: row.city,
        state: row.state,
        zipCode: row.zip_code,
        isCurrent: Boolean(row.is_current),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      contacts: contacts.map((row: any) => ({
        id: row.id,
        clientId: row.client_id,
        contactType: row.contact_type,
        firstName: row.first_name,
        lastName: row.last_name,
        relationship: row.relationship,
        phone: row.phone,
        email: row.email,
        isPrimary: Boolean(row.is_primary),
        canAuthorizeServices: Boolean(row.can_authorize_services),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      careNeeds: careNeeds.map((row: any) => ({
        id: row.id,
        clientId: row.client_id,
        careType: row.care_type,
        careDescription: row.care_description,
        frequencyPerWeek: row.frequency_per_week,
        hoursPerVisit: row.hours_per_visit,
        preferredDays: row.preferred_days,
        preferredTime: row.preferred_time,
        specialInstructions: row.special_instructions,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      medicalInfo: medicalInfoList.length > 0 ? {
        id: medicalInfoList[0].id,
        clientId: medicalInfoList[0].client_id,
        diagnosis: medicalInfoList[0].diagnosis,
        medications: medicalInfoList[0].medications,
        allergies: medicalInfoList[0].allergies,
        mobilityLevel: medicalInfoList[0].mobility_level,
        cognitiveLevel: medicalInfoList[0].cognitive_level,
        specialNeeds: medicalInfoList[0].special_needs,
        physicianName: medicalInfoList[0].physician_name,
        physicianPhone: medicalInfoList[0].physician_phone,
        createdAt: medicalInfoList[0].created_at,
        updatedAt: medicalInfoList[0].updated_at,
      } : null,
      notes: notes
        .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 20)
        .map((row: any) => ({
          id: row.id,
          clientId: row.client_id,
          noteCategory: row.note_category,
          noteText: row.note_text,
          createdBy: row.created_by,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })),
    };
    
    return c.json(profile);
  } catch (error: any) {
    console.error("Error fetching client:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// POST /api/clients - Create new client
// ============================================================================
app.post("/clients", async (c) => {
  try {
    const body = await c.req.json();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const client = await storage.create("clients", {
      first_name: body.firstName,
      last_name: body.lastName,
      preferred_name: body.preferredName || null,
      email: body.email || null,
      phone: body.phone || null,
      birth_date: body.birthDate || null,
      gender: body.gender || null,
      status: body.status || 'inquiry'
    });
    
    return c.json({ 
      id: client.id,
      message: "Client created successfully" 
    }, 201);
  } catch (error: any) {
    console.error("Error creating client:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// PUT /api/clients/:id - Update client
// ============================================================================
app.put("/clients/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    await storage.update("clients", id, {
      first_name: body.firstName,
      last_name: body.lastName,
      preferred_name: body.preferredName || null,
      email: body.email || null,
      phone: body.phone || null,
      birth_date: body.birthDate || null,
      gender: body.gender || null,
      status: body.status
    });
    
    return c.json({ message: "Client updated successfully" });
  } catch (error: any) {
    console.error("Error updating client:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// DELETE /api/clients/:id - Delete client
// ============================================================================
app.delete("/clients/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    await storage.delete("clients", id);
    
    return c.json({ message: "Client deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting client:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
