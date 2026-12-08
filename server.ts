import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Init Gemini
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  app.post("/api/generate-script", async (req, res) => {
    try {
      const { topic, language, duration, style, targetAudience, platform } = req.body;

      if (!topic || !language) {
        return res.status(400).json({ error: "Topic and language are required." });
      }

      const prompt = `You are a professional video scriptwriter. Create a highly engaging, professional video script.
      Platform/Type: ${platform}
      Topic: ${topic}
      Language: ${language}
      Target Duration: ${duration}
      Style/Tone: ${style}
      Target Audience: ${targetAudience}

      The output MUST be formatted as Markdown and follow this structure strictly:
      # [Engaging Title]

      ## Introduction / Hook
      [Write a powerful hook to grab attention in the first 5 seconds]

      ## Body
      [Write the main content of the script, keep it fluid, natural, and formatted well]

      ## Conclusion & Call to Action
      [Write a strong conclusion and a clear CTA (like subscribing, commenting, or clicking a link)]

      Ensure the pacing matches the platform. Do not add any extra conversational text outside of the script itself.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      res.json({ script: response.text });
    } catch (error) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Failed to generate script" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // @ts-ignore
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // @ts-ignore
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
