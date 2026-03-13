import OpenAI from "openai";
import PDFParser from "pdf2json";
import dbConnect from "@/lib/mongodb";
import Summary from "@/lib/models/Summary";

// Initialize Nebius client (OpenAI-compatible)
const client = new OpenAI({
    baseURL: "https://api.studio.nebius.ai/v1/",
    apiKey: process.env.NEBIUS_API_KEY,
});

export const runtime = 'nodejs';

export async function POST(req) {
    try {
        const formData = await req.formData();
        const file = formData.get("file");
        const clerkId = formData.get("clerkId");
        if (!file) return Response.json({ error: "No file provided" }, { status: 400 });

        const buffer = Buffer.from(await file.arrayBuffer());

        // 1. Extract Text using pdf2json
        const pdfParser = new PDFParser(null, 1);
        const extractedText = await new Promise((resolve, reject) => {
            pdfParser.on("pdfParser_dataError", (errData) => reject(errData.parserError));
            pdfParser.on("pdfParser_dataReady", () => resolve(pdfParser.getRawTextContent()));
            pdfParser.parseBuffer(buffer);
        });

        if (!extractedText || extractedText.trim().length < 10) {
            return Response.json({ error: "Empty PDF content" }, { status: 400 });
        }

        // 2. Call Nebius AI (using a model like Llama-3.1-70B)
        const response = await client.chat.completions.create({
            model: "deepseek-ai/DeepSeek-R1-0528-fast", // Check Nebius dashboard for latest models
            messages: [
                {
                    role: "system",
                    content: "You are a professional assistant that provides concise, bulleted summaries of documents."
                },
                {
                    role: "user",
                    content: `Summarize the following text and please provide the summary only and remove the think part: ${extractedText.substring(0, 12000)}`
                }
            ],
            temperature: 0.3,
        });

        const rawSummary = response.choices[0].message.content;
        const cleanSummary = rawSummary.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

        if (clerkId) {
            await dbConnect();
            await Summary.create({
                clerkId,
                fileName: file.name,
                summaryText: cleanSummary,
            });
        }

        return Response.json({ summary: cleanSummary });

    } catch (error) {
        console.error("Nebius/PDF Error:", error);
        if (error.status === 429) {
            return Response.json({ error: "Nebius Rate Limit Reached" }, { status: 429 });
        }
        return Response.json({ error: "Failed to summarize PDF" }, { status: 500 });
    }
}