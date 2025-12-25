import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Category } from "../types";

const SYSTEM_INSTRUCTION = `
You are an expert financial data parser. Your task is to extract transaction details from unstructured text (OCR output from bank statements like PhonePe, GPay, etc.) or document images/PDFs and categorize them strictly.

**Categorization Rules:**
- EKART, Amazon, Flipkart, ZUDIO, Myntra -> ${Category.SHOPPING}
- Swiggy, Zomato, Burger King, Restaurant, Cook, Kitchen -> ${Category.FOOD}
- Jio, Netflix, PVR, Cinema, Hotstar -> ${Category.ENTERTAINMENT}
- College, School, Udemy, Coursera, Books -> ${Category.EDUCATION}
- Uber, Ola, Rapido, Petrol, PMPL, Fuel -> ${Category.TRANSPORT}
- Airtel, Electricity, Water, Broadband, Mobile -> ${Category.BILLS}
- UPSTOX, Zerodha, Groww, SIP, Mutual Fund -> ${Category.INVESTMENT}
- Received from, Salary, Credit -> ${Category.INCOME}
- If unsure, use -> ${Category.OTHERS}

**Output Format:**
Return a JSON object containing an array of transactions.
`;

export type TransactionInput = string | { data: string; mimeType: string };

export const parseTransactions = async (input: TransactionInput): Promise<Transaction[]> => {
  // Initialize the client here to ensure process.env.API_KEY is available
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    let contents;

    if (typeof input === 'string') {
      contents = `Parse the following transaction statement text:\n\n${input}`;
    } else {
      contents = {
        parts: [
          {
            inlineData: {
              mimeType: input.mimeType,
              data: input.data
            }
          },
          {
            text: "Extract and categorize all transactions visible in this document. Return the data in the specified JSON format."
          }
        ]
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            transactions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING, description: "Format YYYY-MM-DD" },
                  description: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  type: { type: Type.STRING, enum: ["DEBIT", "CREDIT"] },
                  category: { 
                    type: Type.STRING, 
                    enum: [
                      "Shopping", "Food", "Entertainment", "Education", 
                      "Transport", "Bills", "Investment", "Income", "Others"
                    ] 
                  },
                },
                required: ["date", "description", "amount", "type", "category"],
              },
            },
          },
        },
      },
    });

    let output = response.text;
    if (!output) throw new Error("No response from Gemini");

    // Clean up potential markdown code blocks (```json ... ```)
    output = output.replace(/^```json\s*/, "").replace(/\s*```$/, "");

    let parsed;
    try {
      parsed = JSON.parse(output);
    } catch (e) {
      console.error("JSON Parse Error. Raw Output:", output);
      throw new Error("Failed to parse Gemini response as JSON");
    }

    return parsed.transactions || [];
  } catch (error) {
    console.error("Error parsing transactions:", error);
    throw error;
  }
};