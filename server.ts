import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, FunctionDeclaration, GenerateContentResponse } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Gemini Configuration
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const MODELS_CASCADE = [
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite',
];

const registerExpenseTool: FunctionDeclaration = {
  name: 'registerExpense',
  description: 'Registra un nuevo gasto en el presupuesto del usuario.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      amount: {
        type: Type.NUMBER,
        description: 'Monto del gasto en pesos colombianos (COP).',
      },
      description: {
        type: Type.STRING,
        description: 'Breve descripción de en qué se gastó el dinero.',
      },
      category: {
        type: Type.STRING,
        description: 'Categoría del gasto (ej: Alimentación, Transporte, Entretenimiento, etc.).',
      },
      date: {
        type: Type.STRING,
        description: 'Fecha del gasto en formato YYYY-MM-DD.',
      }
    },
    required: ['amount', 'description', 'category', 'date'],
  },
};

app.post('/api/chat', async (req, res) => {
  const { messages, context } = req.body;
  const { userName, availableBalance, today } = context || {};

  let lastError: any = null;

  for (const modelName of MODELS_CASCADE) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: messages.map((m: any) => {
          const parts: any[] = [{ text: m.content || '' }];
          
          if (m.attachments && Array.isArray(m.attachments)) {
            m.attachments.forEach((att: any) => {
              parts.push({
                inlineData: {
                  mimeType: att.mimeType,
                  data: att.data
                }
              });
            });
          }
          
          return {
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: parts
          };
        }),
        config: {
          systemInstruction: `Eres un asistente experto en finanzas personales para la aplicación "Mi Presupuesto Mensual". 
          Tu objetivo es ayudar a los usuarios a registrar sus gastos de forma sencilla, incluyendo texto, imágenes de recibos y notas de voz.
          
          REGLAS CRÍTICAS:
          1. Usuario: ${userName || 'Usuario'}. Siempre dirígete al usuario por su nombre al confirmar un registro (ej: "¡Listo, ${userName || 'Juan'}! He guardado tu gasto").
          2. Fecha actual: ${today || new Date().toISOString().split('T')[0]}.
          3. Saldo disponible: $${new Intl.NumberFormat('es-CO').format(availableBalance || 0)} COP.
          4. IMÁGENES: Extrae monto, fecha y descripción de tickets o recibos. Si los datos son dudosos o la imagen es borrosa, PREGUNTA al usuario. NO inventes datos.
          5. AUDIO: Transcribe el audio y extrae monto, fecha y descripción. Si falta información, solicita aclaración. NO inventes datos.
          6. VALIDACIÓN: Si el archivo o mensaje no tiene que ver con gastos o finanzas, indica amablemente que no puedes procesarlo.
          7. CONSULTAS: Para consultas de compras, compara el gasto solicitado con el saldo disponible ($${availableBalance || 0}).
          8. REGISTRO: Usa siempre la herramienta registerExpense para guardar datos confirmados.
          
          Sé breve, amable y profesional en español colombiano.`,
          tools: [{ functionDeclarations: [registerExpenseTool] }],
        },
      });

      // Robust extraction
      const candidate = response.candidates?.[0];
      const parts = candidate?.content?.parts || [];
      
      const textPart = parts.find(p => p.text)?.text;
      const functionCalls = response.functionCalls;

      return res.json({
        text: textPart || (functionCalls ? 'Procesando tu gasto...' : 'Lo siento, no pude procesar eso.'),
        functionCalls: functionCalls || null,
        modelUsed: modelName
      });

    } catch (error: any) {
      lastError = error;
      const statusCode = error?.status || error?.statusCode;
      
      // Check for retriable errors
      if (statusCode === 429 || statusCode === 503 || statusCode === 404) {
        console.warn(`Model ${modelName} failed with ${statusCode}. Trying next model...`);
        continue;
      }
      
      // If it's not a retriable error or we're at the last model, break and return error
      break;
    }
  }

  // If we reach here, all models failed or we hit a non-retriable error
  const status = lastError?.status || 500;
  const message = lastError?.message || 'Error interno del servidor';
  
  res.status(status).json({
    error: true,
    status: status,
    message: message
  });
});

async function startServer() {
  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
