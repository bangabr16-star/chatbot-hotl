import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config({
  path: "config.env"
});


const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

// CEK API KEY
if (!process.env.GEMINI_API_KEY) {
  console.log("❌ GEMINI_API_KEY tidak ditemukan");
  process.exit(1);
}

console.log("✅ GEMINI_API_KEY Loaded");

// INIT GEMINI
const ai = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

// MODEL
const GEMINI_MODEL = "gemini-2.5-flash";

const model = ai.getGenerativeModel({
  model: GEMINI_MODEL,
});

// ENDPOINT CHAT
app.post("/api/chat", async (req, res) => {
  try {

    const { message, conversation } = req.body;

    // VALIDASI
    if (!message) {
      return res.status(400).json({
        reply: "Pesan kosong 😢",
      });
    }

    // FORMAT HISTORY CHAT
    let contents = [];

    // Jika ada conversation/history
    if (Array.isArray(conversation)) {

      contents = conversation.map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      }));

    }

    // Tambah pesan user terbaru
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    // GENERATE CONTENT
    const result = await model.generateContent({
      contents,

      generationConfig: {
  temperature: 0.6,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 120,
},


      systemInstruction: `
Kamu adalah AI chatbot hotel modern.

Nama hotel: Highad Resort
Lokasi: Bogor
Check-in: 13:00
Check-out: 12:00
Harga mulai: Rp1.000.000

Fasilitas:
- kolam renang
- wifi gratis
- sarapan gratis

Gaya bicara:
- santai
- singkat
- natural seperti admin WhatsApp
- jangan terlalu formal
- maksimal 2-3 kalimat
- gunakan emoji secukupnya
- langsung ke inti jawaban

Tugas:
- bantu booking kamar
- bantu info harga
- bantu info fasilitas hotel
- bantu check in/check out

Contoh:

User: booking kamar
AI: Tentu 😊 Mau booking untuk tanggal berapa dan berapa orang?

User: ada kamar deluxe?
AI: Ada 😊 Mau saya bantu cek harga dan ketersediaannya?

User: harga kamar?
AI: Mulai dari Rp1.000.000/malam 😊
`
    });

    const response = await result.response;

    const text = response.text();

    console.log("🧠 AI:", text);

    res.status(200).json({
      success: true,
      reply: text || "AI tidak memberi jawaban 😢",
    });

  } catch (error) {

    console.log("❌ GEMINI ERROR:");
    console.log(error);

    res.status(500).json({
      success: false,
      reply: "Server error 😢",
      error: error.message,
    });

  }
});

// ROOT
app.get("/", (req, res) => {
  res.send("Server Gemini Hotel AI aktif");
});

// RUN SERVER
app.listen(PORT, () => {

  console.log("Server berjalan");
  console.log("http://localhost:" + PORT);
  console.log("Model: " + GEMINI_MODEL);

});

