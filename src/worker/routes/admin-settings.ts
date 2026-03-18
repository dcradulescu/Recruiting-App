import { Hono } from "hono";
import { getJsonData, saveJsonData } from "../utils/json-storage";

const app = new Hono<{ Bindings: Env }>();

// Background Check Settings
app.get("/admin/background-check-settings", async (c) => {
  try {
    const settings = await getJsonData(c.env.R2_BUCKET, "admin/background-check-settings.json");
    return c.json({ sites: settings?.sites || [] });
  } catch (error) {
    console.error("Error loading background check settings:", error);
    return c.json({ sites: [] });
  }
});

app.put("/admin/background-check-settings", async (c) => {
  try {
    const body = await c.req.json();
    await saveJsonData(c.env.R2_BUCKET, "admin/background-check-settings.json", {
      sites: body.sites || [],
      updatedAt: new Date().toISOString(),
    });
    return c.json({ success: true });
  } catch (error) {
    console.error("Error saving background check settings:", error);
    return c.json({ error: "Failed to save settings" }, 500);
  }
});

// Avatar Settings (for lip-sync avatar configuration)
app.get("/admin/avatar-settings", async (c) => {
  try {
    const settings = await getJsonData(c.env.R2_BUCKET, "admin/avatar-settings.json");
    return c.json(settings || {
      avatarType: "static",
      staticImageUrl: "https://019bbe2e-b1fe-7d03-87da-bfdc19dbb890.mochausercontent.com/CaregiverAvatarCircle.png",
      videoAvatarUrl: null,
      ttsEnabled: false,
      ttsVoice: "default",
    });
  } catch (error) {
    console.error("Error loading avatar settings:", error);
    return c.json({
      avatarType: "static",
      staticImageUrl: "https://019bbe2e-b1fe-7d03-87da-bfdc19dbb890.mochausercontent.com/CaregiverAvatarCircle.png",
    });
  }
});

app.put("/admin/avatar-settings", async (c) => {
  try {
    const body = await c.req.json();
    await saveJsonData(c.env.R2_BUCKET, "admin/avatar-settings.json", {
      ...body,
      updatedAt: new Date().toISOString(),
    });
    return c.json({ success: true });
  } catch (error) {
    console.error("Error saving avatar settings:", error);
    return c.json({ error: "Failed to save settings" }, 500);
  }
});

// General Admin Configuration
app.get("/admin/config", async (c) => {
  try {
    const config = await getJsonData(c.env.R2_BUCKET, "admin/config.json");
    return c.json(config || {
      companyName: "Visiting Angels Greenville",
      companyLogo: null,
      primaryColor: "#0066cc",
      accentColor: "#00cc66",
    });
  } catch (error) {
    console.error("Error loading admin config:", error);
    return c.json({
      companyName: "Visiting Angels Greenville",
    });
  }
});

app.put("/admin/config", async (c) => {
  try {
    const body = await c.req.json();
    await saveJsonData(c.env.R2_BUCKET, "admin/config.json", {
      ...body,
      updatedAt: new Date().toISOString(),
    });
    return c.json({ success: true });
  } catch (error) {
    console.error("Error saving admin config:", error);
    return c.json({ error: "Failed to save config" }, 500);
  }
});

export default app;
