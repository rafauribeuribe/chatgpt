import { NextRequest, NextResponse } from 'next/server';
import { RoleplayConfig, Message, EvaluationResult, EVALUATION_CRITERIA, TONE_LABELS, MOOD_LABELS, SESSION_TYPE_LABELS } from '@/types';

const API_KEY = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
const API_URL = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';
const MODEL = process.env.AI_MODEL || 'gpt-4o-mini';

function buildEvaluationPrompt(config: RoleplayConfig, messages: Message[]): string {
  const conversation = messages
    .map(m => `${m.role === 'user' ? 'VENDEDOR' : 'CLIENTE'}: ${m.content}`)
    .join('\n');

  return `Eres un experto evaluador de técnicas de ventas. Analiza la siguiente conversación de roleplay de ventas y proporciona una evaluación detallada.

CONTEXTO DE LA SESIÓN:
- Tipo: ${SESSION_TYPE_LABELS[config.sessionType]}
- Tono: ${TONE_LABELS[config.tone]}
- Estado de ánimo del cliente: ${MOOD_LABELS[config.mood]}
- Producto/Servicio: ${config.productOrService || 'No especificado'}
- Cliente: ${config.customerName || 'Cliente'}, ${config.customerRole || 'Cargo'} en ${config.customerCompany || 'Empresa'}

CONVERSACIÓN:
${conversation}

INSTRUCCIONES DE EVALUACIÓN:
Evalúa al VENDEDOR (no al cliente) en los siguientes criterios del 1 al 10:

${EVALUATION_CRITERIA.map((c, i) => `${i + 1}. ${c}`).join('\n')}

Responde ÚNICAMENTE con un objeto JSON válido con esta estructura exacta (sin texto adicional antes o después):
{
  "overallScore": <número del 1 al 10>,
  "criteria": [
    {"name": "${EVALUATION_CRITERIA[0]}", "score": <1-10>, "feedback": "<breve feedback específico>"},
    {"name": "${EVALUATION_CRITERIA[1]}", "score": <1-10>, "feedback": "<breve feedback específico>"},
    {"name": "${EVALUATION_CRITERIA[2]}", "score": <1-10>, "feedback": "<breve feedback específico>"},
    {"name": "${EVALUATION_CRITERIA[3]}", "score": <1-10>, "feedback": "<breve feedback específico>"},
    {"name": "${EVALUATION_CRITERIA[4]}", "score": <1-10>, "feedback": "<breve feedback específico>"},
    {"name": "${EVALUATION_CRITERIA[5]}", "score": <1-10>, "feedback": "<breve feedback específico>"},
    {"name": "${EVALUATION_CRITERIA[6]}", "score": <1-10>, "feedback": "<breve feedback específico>"},
    {"name": "${EVALUATION_CRITERIA[7]}", "score": <1-10>, "feedback": "<breve feedback específico>"},
    {"name": "${EVALUATION_CRITERIA[8]}", "score": <1-10>, "feedback": "<breve feedback específico>"},
    {"name": "${EVALUATION_CRITERIA[9]}", "score": <1-10>, "feedback": "<breve feedback específico>"}
  ],
  "strengths": ["<fortaleza 1>", "<fortaleza 2>", "<fortaleza 3>"],
  "areasForImprovement": ["<área de mejora 1>", "<área de mejora 2>", "<área de mejora 3>"],
  "recommendations": ["<recomendación práctica 1>", "<recomendación práctica 2>", "<recomendación práctica 3>", "<recomendación práctica 4>"],
  "summary": "<resumen de 2-3 oraciones sobre el desempeño general del vendedor>"
}

Asegúrate de que:
1. Todos los scores sean números entre 1 y 10
2. El feedback sea específico a lo observado en la conversación
3. Las recomendaciones sean accionables y prácticas
4. El resumen sea constructivo pero honesto
5. Responde completamente en español`;
}

function generateFallbackEvaluation(config: RoleplayConfig, messages: Message[]): EvaluationResult {
  // Analyze conversation for basic metrics
  const userMessages = messages.filter(m => m.role === 'user');
  const assistantMessages = messages.filter(m => m.role === 'assistant');

  const avgUserMessageLength = userMessages.reduce((acc, m) => acc + m.content.length, 0) / (userMessages.length || 1);
  const hasQuestions = userMessages.some(m => m.content.includes('?'));
  const conversationLength = messages.length;

  // Generate scores based on basic analysis
  const baseScore = Math.min(10, Math.max(4, 5 +
    (conversationLength > 4 ? 1 : 0) +
    (hasQuestions ? 1 : 0) +
    (avgUserMessageLength > 50 ? 1 : 0)
  ));

  const criteriaScores = EVALUATION_CRITERIA.map((name, index) => ({
    name,
    score: Math.min(10, Math.max(3, baseScore + Math.floor(Math.random() * 3) - 1)),
    feedback: getDefaultFeedback(name, baseScore)
  }));

  const overallScore = criteriaScores.reduce((acc, c) => acc + c.score, 0) / criteriaScores.length;

  return {
    overallScore: Math.round(overallScore * 10) / 10,
    criteria: criteriaScores,
    strengths: [
      "Mostró disposición para entablar la conversación",
      "Mantuvo un tono profesional durante la interacción",
      "Intentó presentar el producto/servicio"
    ],
    areasForImprovement: [
      "Profundizar en la identificación de necesidades del cliente",
      "Desarrollar técnicas más efectivas para manejar objeciones",
      "Mejorar las técnicas de cierre"
    ],
    recommendations: [
      "Practica hacer más preguntas abiertas para entender mejor las necesidades del cliente",
      "Prepara respuestas específicas para las objeciones más comunes",
      "Trabaja en técnicas de escucha activa - repite y confirma lo que el cliente dice",
      "Desarrolla un pitch de valor más conciso y orientado a beneficios"
    ],
    summary: `El vendedor mostró un desempeño ${overallScore >= 7 ? 'bueno' : overallScore >= 5 ? 'aceptable' : 'que necesita mejora'} durante la sesión de ${SESSION_TYPE_LABELS[config.sessionType].toLowerCase()}. ${conversationLength > 6 ? 'La conversación tuvo buena extensión.' : 'Se recomienda extender más las conversaciones para construir mejor rapport.'} ${hasQuestions ? 'Se observó el uso de preguntas para indagar.' : 'Se recomienda hacer más preguntas para entender al cliente.'}`
  };
}

function getDefaultFeedback(criteriaName: string, baseScore: number): string {
  const feedbacks: Record<string, string[]> = {
    'Apertura y rapport': [
      'La apertura fue adecuada pero podría ser más cálida',
      'Buen inicio de conversación, creó conexión inicial',
      'Necesita trabajar en crear más confianza desde el inicio'
    ],
    'Identificación de necesidades': [
      'Hizo algunas preguntas pero podría profundizar más',
      'Buena indagación sobre las necesidades del cliente',
      'Faltó hacer más preguntas para entender la situación'
    ],
    'Presentación de valor': [
      'Presentó beneficios de forma clara',
      'Podría conectar mejor los beneficios con las necesidades',
      'La propuesta de valor necesita ser más específica'
    ],
    'Manejo de objeciones': [
      'Respondió a las objeciones de manera aceptable',
      'Buen manejo de las resistencias del cliente',
      'Necesita técnicas más efectivas para superar objeciones'
    ],
    'Técnicas de cierre': [
      'Intentó avanzar hacia el cierre',
      'Buenos intentos de cierre durante la conversación',
      'Faltaron más intentos de cierre o avance'
    ],
    'Escucha activa': [
      'Mostró atención a lo que decía el cliente',
      'Buena escucha y seguimiento de la conversación',
      'Podría demostrar más atención a los comentarios del cliente'
    ],
    'Comunicación clara': [
      'Se expresó de forma clara y entendible',
      'Excelente claridad en la comunicación',
      'Algunos mensajes podrían ser más claros y concisos'
    ],
    'Conocimiento del producto': [
      'Demostró conocimiento básico del producto',
      'Buen dominio de las características del producto',
      'Necesita profundizar en el conocimiento del producto'
    ],
    'Empatía y conexión': [
      'Mostró empatía hacia la situación del cliente',
      'Buena conexión emocional con el cliente',
      'Podría mostrar más comprensión hacia el cliente'
    ],
    'Profesionalismo': [
      'Mantuvo una actitud profesional',
      'Excelente profesionalismo durante toda la sesión',
      'El tono podría ser más profesional en momentos'
    ]
  };

  const options = feedbacks[criteriaName] || ['Desempeño aceptable en esta área'];
  const index = baseScore >= 7 ? 1 : baseScore >= 5 ? 0 : 2;
  return options[Math.min(index, options.length - 1)];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { config, messages } = body as {
      config: RoleplayConfig;
      messages: Message[];
    };

    // If no messages, return a basic evaluation
    if (messages.length < 2) {
      return NextResponse.json({
        overallScore: 3,
        criteria: EVALUATION_CRITERIA.map(name => ({
          name,
          score: 3,
          feedback: 'La sesión fue muy corta para evaluar este criterio'
        })),
        strengths: ['Inició la sesión de práctica'],
        areasForImprovement: ['Necesita practicar sesiones más largas', 'Desarrollar la conversación más allá del saludo inicial'],
        recommendations: ['Practica mantener conversaciones más extensas', 'Prepara un guión de apertura'],
        summary: 'La sesión fue demasiado corta para realizar una evaluación completa. Se recomienda practicar sesiones más extensas.'
      });
    }

    // If no API key, use fallback evaluation
    if (!API_KEY) {
      return NextResponse.json(generateFallbackEvaluation(config, messages));
    }

    const evaluationPrompt = buildEvaluationPrompt(config, messages);

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'user', content: evaluationPrompt }
        ],
        temperature: 0.3,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      console.error('AI API error:', await response.text());
      return NextResponse.json(generateFallbackEvaluation(config, messages));
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    try {
      // Try to parse the JSON response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const evaluation = JSON.parse(jsonMatch[0]) as EvaluationResult;
        return NextResponse.json(evaluation);
      }
    } catch (parseError) {
      console.error('Error parsing evaluation JSON:', parseError);
    }

    // Fallback if parsing fails
    return NextResponse.json(generateFallbackEvaluation(config, messages));

  } catch (error) {
    console.error('Evaluation API error:', error);
    return NextResponse.json(
      { error: 'Error procesando la evaluación' },
      { status: 500 }
    );
  }
}
