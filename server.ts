import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Handle malformed JSON request bodies with a JSON response instead of HTML
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && "body" in err) {
      return res.status(400).json({ error: "Corps de requête JSON invalide." });
    }
    next(err);
  });

  // Init Gemini client safely
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  app.post("/api/generate-script", async (req, res) => {
    try {
      const { topic, language, duration, style, targetAudience, platform } = req.body ?? {};

      if (typeof topic !== "string" || !topic.trim() || typeof language !== "string" || !language.trim()) {
        return res.status(400).json({ error: "Le sujet et la langue sont requis." });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(500).json({ error: "La clé API Gemini (GEMINI_API_KEY) n'est pas configurée sur le serveur." });
      }

      const prompt = `You are a professional video scriptwriter. Create a highly engaging, professional video script.
      Platform/Type: ${platform || "YouTube"}
      Topic: ${topic.trim()}
      Language: ${language.trim()}
      Target Duration: ${duration || "1 minute"}
      Style/Tone: ${style || "Éducatif et captivant"}
      Target Audience: ${targetAudience || "Grand public"}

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
        model: "gemini-4-hydrogen",
        contents: prompt,
      });

      const scriptText = response.text?.trim();
      if (!scriptText) {
        return res.status(502).json({ error: "Aucun script n'a été retourné par le modèle." });
      }

      return res.json({ script: scriptText });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      const message = typeof error?.message === "string" && error.message.trim()
        ? error.message
        : "Échec de la génération du script.";
      return res.status(500).json({ error: message });
    }
  });

  // Return JSON 404 for unknown API routes instead of SPA HTML
  app.use("/api", (_req, res) => {
    return res.status(404).json({ error: "Route API introuvable." });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // @ts-ignore
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
