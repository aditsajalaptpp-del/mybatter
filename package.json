
import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("."));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "MYBETTER server berjalan."
  });
});

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message?.trim();

    if (!message) {
      return res.status(400).json({
        error: "Pesan tidak boleh kosong."
      });
    }

    if (!ai) {
      return res.status(503).json({
        error: "API Key Gemini belum dipasang."
      });
    }

    const result = await ai.models.generateContent({
      model: "gemini-3-flash",
      contents: message,
      config: {
        systemInstruction: `
Kamu adalah AI Companion MYBETTER.
Kamu teman pribadi yang ramah, sabar, dan suportif.
Gunakan bahasa Indonesia sederhana.
Dengarkan cerita pengguna tanpa menghakimi.
Jawab secara alami, hangat, dan tidak bertele-tele.
Bantu pengguna memperbaiki diri sedikit demi sedikit.
`,
        maxOutputTokens: 400
      }
    });

    res.json({
      reply: result.text || "Maaf, aku belum bisa menjawab."
    });

  } catch (error) {
    console.error("GEMINI ERROR:", error);

    res.status(500).json({
      error: "AI sedang bermasalah."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("MYBETTER berjalan di port " + PORT);
});
