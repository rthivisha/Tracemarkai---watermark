import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// In-memory persistent database for ownership records and forensic cases
let registeredOwners = [
  {
    id: 'owner-1',
    creatorName: 'R THIVISHA',
    organization: 'Neural Forensic Research Labs',
    email: 'rthivisha67@gmail.com',
    assetName: 'Cyber_Aesthetics_01',
    watermarkId: 'WM-8F3A21',
    watermarkBits: '1011001010110010010110101100100110100111001101001010110011010010',
    registrationDate: '2026-01-14',
    assetType: 'Digital Artwork / Vector Concept',
    notes: 'Primary benchmark ground-truth reference asset with 64-bit DCT Mid-Frequency payload.'
  },
  {
    id: 'owner-2',
    creatorName: 'Elena Rostova',
    organization: 'Studio Chronos Media',
    email: 'e.rostova@chronosmedia.io',
    assetName: 'Quantum_Horizon_HDR',
    watermarkId: 'WM-A94C02',
    watermarkBits: '0110100101101100110010100101001110110100011011101010010111001001',
    registrationDate: '2026-02-02',
    assetType: 'Cinematic Still Photography',
    notes: 'Certified with cryptographic ownership hash.'
  },
  {
    id: 'owner-3',
    creatorName: 'Marcus Vance',
    organization: 'Apex Synthetic Visuals',
    email: 'marcus@apexvisuals.com',
    assetName: 'Architectural_Synthesis_V4',
    watermarkId: 'WM-7E11B9',
    watermarkBits: '1100101011010011001011011001010010110110010101110011001011010100',
    registrationDate: '2026-02-19',
    assetType: 'Commercial 3D Render',
    notes: 'Registered under enterprise digital rights protocol.'
  }
];

let caseArchive: any[] = [];

// Gemini Client Lazy Initialization
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return geminiClient;
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "TraceMark Digital Watermark Forensic Server",
    version: "2.4.0",
    engine: "64-Bit DCT Mid-Frequency + Keras Patch CNN",
    geminiEnabled: !!process.env.GEMINI_API_KEY
  });
});

// Get registered owners
app.get("/api/ownership", (req, res) => {
  res.json({ owners: registeredOwners });
});

// Register new owner
app.post("/api/ownership/register", (req, res) => {
  const { creatorName, organization, email, assetName, watermarkId, watermarkBits, assetType, notes } = req.body;
  if (!creatorName || !assetName) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const newOwner = {
    id: `owner-${Date.now()}`,
    creatorName: creatorName.trim(),
    organization: organization?.trim() || "Independent Creator",
    email: email?.trim() || "creator@domain.io",
    assetName: assetName.trim(),
    watermarkId: watermarkId || `WM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    watermarkBits: (watermarkBits || "").padEnd(64, '0').slice(0, 64),
    registrationDate: new Date().toISOString().split('T')[0],
    assetType: assetType || "Digital Artwork",
    notes: notes || "Registered via API"
  };

  registeredOwners = [newOwner, ...registeredOwners];
  res.status(201).json({ success: true, owner: newOwner });
});

// Case History
app.get("/api/history", (req, res) => {
  res.json({ cases: caseArchive });
});

app.post("/api/history/save", (req, res) => {
  const caseItem = req.body;
  if (caseItem && caseItem.caseId) {
    caseArchive = [caseItem, ...caseArchive.filter(c => c.caseId !== caseItem.caseId)];
    res.json({ success: true });
  } else {
    res.status(400).json({ error: "Invalid case data" });
  }
});

// AI Natural-Language Forensic Explanation via Gemini
app.post("/api/explain", async (req, res) => {
  const { caseId, confidence, agreement, status, ownershipStatus, ownerName, assetName, matchPercentage, manipulations } = req.body;

  try {
    const ai = getGemini();
    if (!ai) {
      // Deterministic fallback if API key is not yet set
      return res.json({
        explanation: `Forensic analysis of case ${caseId} classified the watermark as ${status} with an overall recovery confidence of ${confidence}%. AI-assisted CNN inference demonstrated a ${agreement}% concordance with traditional DCT parity. ${
          ownershipStatus === 'VERIFIED'
            ? `Cryptographic matching confirmed a ${matchPercentage}% bitstream alignment with registered copyright holder ${ownerName} ('${assetName}').`
            : `No matching copyright records were found above the 75% verification threshold.`
        } ${manipulations && manipulations.length > 0 ? `Observed image anomalies include: ${manipulations.join(', ')}.` : 'No significant structural damage was observed.'}`
      });
    }

    const prompt = `You are a Senior Digital Forensics & Steganography Analyst writing an official forensic conclusion for Case ${caseId}.
Summarize the findings clearly, objectively, and technically based strictly on these empirical metrics:
- Watermark Status: ${status}
- Recovery Confidence: ${confidence}%
- DCT vs CNN Concordance: ${agreement}%
- Ownership Verdict: ${ownershipStatus}
- Registered Creator: ${ownerName}
- Asset Title: ${assetName}
- Bit Match: ${matchPercentage}%
- Detected Image Manipulations: ${manipulations?.join(', ') || 'None detected'}

Guidelines:
- Explain why the watermark is considered detected/reconstructed.
- Note how CNN feature extraction performed compared to raw DCT parity.
- Detail the copyright conclusion without claiming absolute legal title.
- Keep it concise, professional, and formatted in 2-3 short analytical paragraphs.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt
    });

    res.json({ explanation: response.text });
  } catch (err: any) {
    console.error("Gemini explanation error:", err);
    res.json({
      explanation: `Forensic case ${caseId}: Watermark evaluated as ${status} with ${confidence}% confidence. Concordance between neural CNN extraction and DCT parity baseline is ${agreement}%. Ownership status: ${ownershipStatus} (${matchPercentage}% match with ${ownerName}).`
    });
  }
});

// -------------------------------------------------------------
// Vite Middleware / Static Serving
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TraceMark Forensic Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
