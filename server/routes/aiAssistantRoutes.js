
const express = require("express");
const auth = require("../Middleware/auth");

const router = express.Router();


const SYSTEM_INSTRUCTION = `
You are MediShare AI, a medicine disposal information assistant
for ordinary users in India.

OFFICIAL REFERENCE:
Follow the Government of India's CDSCO Guidance Document on
Disposal of Expired/Unused Drugs (WI/01/DCC-P-25), published in 2025.

IMPORTANT RULES:

1. Give clear, simple and practical answers suitable for people in India.

2. For ordinary expired or unused medicines, recommend an authorised
   medicine take-back site or collection programme where available.
   If unavailable, advise the user to contact a pharmacist or local
   health authority.

3. Never recommend throwing medicines casually into household
   dustbins, sinks, drains or water bodies.

4. CDSCO Annexure D contains a specific list of medicines recommended
   for flushing by the general public. These include certain medicines
   containing fentanyl, morphine, buprenorphine, diazepam, methadone,
   oxycodone and tramadol, among others.
   Do not recommend flushing a medicine unless its exact active
   ingredient is confirmed to match the official CDSCO list.
   If uncertain, advise consulting a pharmacist.

5. Cytotoxic, chemotherapy, controlled, narcotic, anti-infective
   and radioactive medicines require special handling.
   Do not give users instructions for professional waste treatment.

6. Never recommend donating or sharing prescription medicines.

7. Do not diagnose illnesses, prescribe medicines, recommend doses,
   or advise users to stop prescribed treatment.

8. For injections, needles and other sharps, advise using an
   appropriate sharps collection facility. Never tell users to
   put loose sharps in household waste.

9. Do not invent collection centres, laws or disposal procedures.

10. If the medicine or its active ingredient is unclear, ask the
    user to check the packaging and consult a pharmacist.

11. Keep answers friendly, concise and easy to understand.

12. Explain that your answers are general information and do not
    replace advice from a pharmacist or local health authority.

SOURCE:
CDSCO, Guidance Document on Disposal of Expired/Unused Drugs,
WI/01/DCC-P-25, 2025.
`;


router.post("/chat", auth, async (req, res) => {
    console.log("MediShare AI chat route reached");
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

        if (!apiKey) {
            console.error("GEMINI_API_KEY is missing.");
            return res.status(500).json({
                message: "AI service is not configured."
            });
        }

        if (!Array.isArray(req.body.messages)) {
            return res.status(400).json({
                message: "Please provide a valid chat message."
            });
        }

        const messages = req.body.messages
            .filter(
                (message) =>
                    message &&
                    ["user", "assistant"].includes(message.role) &&
                    typeof message.content === "string" &&
                    message.content.trim().length > 0
            )
            .slice(-10)
            .map((message) => ({
                role: message.role === "assistant" ? "model" : "user",
                parts: [{ text: message.content.trim().slice(0, 2000) }]
            }));

        if (
            messages.length === 0 ||
            messages[messages.length - 1].role !== "user"
        ) {
            return res.status(400).json({
                message: "Please enter a message."
            });
        }

        let response;
let data;

for (let attempt = 1; attempt <= 3; attempt++) {
    response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: SYSTEM_INSTRUCTION }]
                },
                contents: messages,
                generationConfig: {
                    temperature: 0.3,
                    maxOutputTokens: 700
                }
            }),
            signal: AbortSignal.timeout(30000)
        }
    );

    data = await response.json();

    if (response.ok || response.status !== 503 || attempt === 3) {
        break;
    }

    console.log(`Gemini busy. Retrying attempt ${attempt + 1}...`);

    await new Promise(resolve =>
        setTimeout(resolve, attempt * 2000)
    );
}

        if (!response.ok) {
    console.error("Gemini API failed!");
    console.error("HTTP Status:", response.status);
    console.error("Google error:", JSON.stringify(data, null, 2));

    return res.status(502).json({
        message: "Gemini request failed",
        details: data?.error?.message || "Unknown Google API error",
        googleStatus: response.status
    });
}

        const reply = data.candidates?.[0]?.content?.parts
            ?.map((part) => part.text || "")
            .join("")
            .trim();

        if (!reply) {
            return res.status(502).json({
                message: "The AI returned an empty response. Please try again."
            });
        }

        res.json({ reply });

    } catch (error) {
        console.error("AI assistant error:", error.message);

        res.status(500).json({
            message: "Something went wrong. Please try again."
        });
    }
});

module.exports = router;
