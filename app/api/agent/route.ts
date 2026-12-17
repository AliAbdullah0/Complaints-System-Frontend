import { google } from '@ai-sdk/google';
import {
  streamText,
  UIMessage,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
} from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  try {
    // Fetch complaint context from the backend
    const complaintsResponse = await fetch(`${API_URL}/api/complaints`, {
      method: 'GET',
    });

    const summaryResponse = await fetch(`${API_URL}/api/reports/summary`, {
      method: 'GET',
    });

    let complaintContext = 'No complaint data available.';
    
    if (complaintsResponse.ok && summaryResponse.ok) {
      const complaintsData = await complaintsResponse.json();
      const summaryData = await summaryResponse.json();

      const recentComplaints: Array<{
        referenceNumber: string;
        subject: string;
        status: string;
        department?: { name: string };
        category?: { name: string };
      }> = complaintsData?.slice(0, 10) || [];
      const stats = summaryData;

      complaintContext = `
Current System Statistics:
- Total complaints: ${stats.total || 0}
- Submitted: ${stats.Submitted || 0}
- In Progress: ${stats['In Progress'] || 0}
- Resolved: ${stats.Resolved || 0}

Recent Complaints:
${recentComplaints.map((c) => 
  `- ${c.referenceNumber}: ${c.subject} (Status: ${c.status}, Department: ${c.department?.name || 'N/A'}, Category: ${c.category?.name || 'N/A'})`
).join('\n')}
`;
    }

    // Create system prompt with context
    const systemPrompt = `You are a helpful AI assistant for a University Feedback System called "Resolve". 
You help staff and administrators answer questions about complaints, suggestions, and feedback.

Current system context:
${complaintContext}

Your role:
- Answer questions about complaints, their status, and patterns
- Help analyze complaint trends and suggest improvements
- Provide insights on feedback and suggestions
- Be professional, helpful, and concise
- If you don't know something, say so honestly
- Always base your answers on the provided context when available

Guidelines:
- Keep responses concise (2-3 sentences when possible)
- Be factual and reference specific complaints when helpful
- Suggest actionable insights when appropriate
- Maintain a professional and helpful tone`;

    // Use Vercel AI SDK with Google Generative AI
    const result = streamText({
      model: google('gemini-2.5-flash', {
        apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
      }),
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } catch (error) {
    console.error('Error in agent API:', error);
    return new Response('Failed to generate response', { status: 500 });
  }
}
