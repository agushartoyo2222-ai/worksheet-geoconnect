import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// AI shape parsing endpoint
app.post("/api/gemini/generate-shape", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const systemInstruction = `You are an expert mathematics teacher and designer of educational worksheets.
Your task is to generate Cartesian coordinate points that form a recognizable, simple closed cartoon shape or drawing when plotted in order.
The coordinate grid is strictly bounded from -10 to 10 for both X and Y. All points MUST be integers between -10 and 10 and form a cute, recognizable illustration.
Make sure the vertices are sequentially connected to draw the target shape.
The last point in the coordinates list MUST be exactly identical to the initial point to close the drawing loop.`;

    const userPrompt = `Create a cartoon outline coordinate set for: "${prompt}".
Identify a nice initial starting point and a list of sequential vertices on a -10 to 10 Cartesian grid which, when connected, forms this shape.
Limit the number of vertices to between 8 and 20 points.
Return the output as structured JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            shapeTitle: {
              type: Type.STRING,
              description: "The uppercase name of the shape, e.g. STAR, FISH, CAT",
            },
            initialPoint: {
              type: Type.ARRAY,
              items: { type: Type.INTEGER },
              description: "The starting coordinate [x, y], must be integers between -10 and 10",
            },
            coordinates: {
              type: Type.ARRAY,
              items: {
                type: Type.ARRAY,
                items: { type: Type.INTEGER },
                description: "Coordinate vertex [x, y]"
              },
              description: "Sequential list of vertices. The first item must be the initial point, and the last item must be IDENTICAL to the initial point to close the shape.",
            },
          },
          required: ["shapeTitle", "initialPoint", "coordinates"],
        },
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Error generating shape from Gemini:", error);
    res.status(500).json({ error: error.message || "Failed to generate shape" });
  }
});

// Vite Middleware/Serving Setup
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Loading Vite in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Running in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

initializeServer().catch((err) => {
  console.error("Failed to start server:", err);
});
