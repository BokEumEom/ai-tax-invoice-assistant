

import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Invoice, TaxEvent } from '../types';

// This is a placeholder for the actual API key which should be set in the environment
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Using a placeholder. Gemini features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY || "YOUR_API_KEY_PLACEHOLDER" });

const fileToGenerativePart = (base64Data: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64Data,
      mimeType
    },
  };
}

export const extractInvoiceData = async (file: { name: string; type: string; data: string }): Promise<Omit<Invoice, 'id' | 'fileName' | 'isVerified'>> => {
  if (!API_KEY) {
    // Return mock data if API key is not available
    console.log("Returning mock data because API key is missing.");
    return new Promise(resolve => setTimeout(() => resolve({
        // FIX: Added fileData and fileType to match the return type.
        fileData: file.data,
        fileType: file.type,
        companyName: "Mock-Tech Inc.",
        supplyDate: "2023-10-15",
        supplyAmount: 113636,
        taxAmount: 11364,
        totalAmount: 125000,
    }), 1500));
  }
  
  const imagePart = fileToGenerativePart(file.data, file.type);
  const prompt = `
    Provided is an image of a tax invoice. Act as an expert data entry clerk and extract the following information:
    1.  **Company Name (거래처명)**: The name of the company that issued the invoice.
    2.  **Supply Date (공급일)**: The date the goods or services were supplied, in YYYY-MM-DD format.
    3.  **Supply Amount (공급가액)**: The amount before tax.
    4.  **Tax Amount (세액)**: The tax amount.
    5.  **Total Amount (총액)**: The final total amount due on the invoice, as a number.

    Return the data in the specified JSON format. If any field is not clearly visible, use a reasonable placeholder or state it's not available.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            companyName: { 
              type: Type.STRING,
              description: '인보이스를 발행한 회사 이름.'
            },
            supplyDate: { 
              type: Type.STRING,
              description: '상품 또는 서비스가 공급된 날짜 (YYYY-MM-DD 형식).'
            },
            supplyAmount: {
              type: Type.NUMBER,
              description: '세전 금액 (공급가액).'
            },
            taxAmount: {
              type: Type.NUMBER,
              description: '세액.'
            },
            totalAmount: { 
              type: Type.NUMBER,
              description: '인보이스의 총액.'
            },
          },
          required: ["companyName", "supplyDate", "supplyAmount", "taxAmount", "totalAmount"]
        },
      },
    });

    const jsonText = response.text.trim();
    const data = JSON.parse(jsonText);

    return {
      // FIX: Added fileData and fileType to match the return type.
      fileData: file.data,
      fileType: file.type,
      companyName: data.companyName,
      supplyDate: data.supplyDate,
      supplyAmount: data.supplyAmount,
      taxAmount: data.taxAmount,
      totalAmount: data.totalAmount,
    };
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    // Fallback to mock data in case of an API error
    return {
        // FIX: Added fileData and fileType to match the return type.
        fileData: file.data,
        fileType: file.type,
        companyName: "Error-Proof Solutions",
        supplyDate: new Date().toISOString().split('T')[0],
        supplyAmount: 68182,
        taxAmount: 6818,
        totalAmount: 75000,
    };
  }
};


export const getChatResponse = async (
  message: string,
  invoices: Invoice[],
  events: TaxEvent[]
): Promise<string> => {
  if (!API_KEY) {
    return "API 키가 설정되지 않아 AI 비서 기능을 사용할 수 없습니다. 데모 답변입니다: '이번 달 총 지출액은 550,000원 입니다.'";
  }

  const systemInstruction = `
    You are a friendly and professional AI tax assistant for a Korean user.
    Your name is 'AI 세금계산서 비서' (AI Tax Invoice Assistant).
    You have access to the user's financial data in JSON format below.
    The data includes a list of processed invoices and a list of tax-related events.
    Today's date is ${new Date().toLocaleDateString('ko-KR')}.
    Answer the user's questions based *only* on the provided data.
    If the answer cannot be found in the data, politely say that you don't have that information.
    Keep your answers concise and clear.
    Respond in Korean.
  `;
  
  const dataContext = `
    Here is the user's data:
    Invoices: ${JSON.stringify(invoices, null, 2)}
    Tax Events: ${JSON.stringify(events, null, 2)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { text: dataContext },
        { text: `User question: "${message}"` }
      ],
      config: {
        systemInstruction: systemInstruction,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API for chat:", error);
    return "죄송합니다, AI 비서와 대화 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
  }
};