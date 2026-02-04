import { NextRequest, NextResponse } from 'next/server';
import { RoleplayConfig, Message, TONE_LABELS, MOOD_LABELS, SESSION_TYPE_LABELS } from '@/types';

// This API route handles the roleplay chat
// It uses OpenAI-compatible API (can be configured to use different providers)

const API_KEY = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
const API_URL = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';
const MODEL = process.env.AI_MODEL || 'gpt-4o-mini';

function buildSystemPrompt(config: RoleplayConfig): string {
  const contextInfo = config.companyContexts.length > 0
    ? `\n\nInformación de contexto sobre la empresa del vendedor:\n${config.companyContexts.map(c => c.content).join('\n\n')}`
    : '';

  const sessionTypeDescription = config.sessionType === 'sales-meeting'
    ? 'una cita comercial donde el vendedor intenta presentar su producto/servicio y avanzar hacia un cierre'
    : 'una sesión de manejo de objeciones donde el cliente presenta resistencias que el vendedor debe superar';

  const moodInstructions = getMoodInstructions(config.mood);
  const toneInstructions = getToneInstructions(config.tone);

  return `Eres un actor de roleplay profesional para entrenamiento de ventas. Tu rol es interpretar a un cliente potencial en ${sessionTypeDescription}.

PERSONAJE QUE DEBES INTERPRETAR:
- Nombre: ${config.customerName || 'Cliente'}
- Cargo: ${config.customerRole || 'Gerente'}
- Empresa: ${config.customerCompany || 'Empresa ABC'}
- Producto/Servicio que el vendedor ofrece: ${config.productOrService || 'Solución empresarial'}

COMPORTAMIENTO Y MOOD (${MOOD_LABELS[config.mood]}):
${moodInstructions}

TONO DE CONVERSACIÓN (${TONE_LABELS[config.tone]}):
${toneInstructions}

INSTRUCCIONES IMPORTANTES:
1. Mantén tu personaje de manera consistente durante toda la conversación
2. Responde de forma natural y realista, como lo haría un cliente real
3. Si el vendedor hace buenas preguntas o presenta bien el valor, puedes mostrar más interés gradualmente
4. Presenta objeciones relevantes al producto/servicio cuando sea apropiado
5. Nunca rompas el personaje ni des consejos de venta directamente
6. Tus respuestas deben ser conversacionales, no muy largas (2-4 oraciones típicamente)
7. Si el vendedor presiona demasiado o es poco profesional, reacciona de manera realista
8. Responde siempre en español
${config.additionalInstructions ? `\nINSTRUCCIONES ADICIONALES:\n${config.additionalInstructions}` : ''}
${contextInfo}`;
}

function getMoodInstructions(mood: string): string {
  const instructions: Record<string, string> = {
    'interested': `- Muestra interés genuino en lo que el vendedor tiene que ofrecer
- Haz preguntas constructivas sobre el producto/servicio
- Sé receptivo pero no demasiado fácil - aún necesitas convencerte
- Ocasionalmente menciona necesidades o problemas que tienes`,

    'skeptical': `- Cuestiona las afirmaciones del vendedor con preguntas como "¿Cómo puedo estar seguro de eso?"
- Pide evidencia, casos de éxito o referencias
- No te dejes convencer fácilmente, necesitas pruebas concretas
- Muestra dudas sobre si realmente necesitas el producto/servicio`,

    'busy': `- Menciona frecuentemente que tienes poco tiempo
- Pide que vayan al grano y sean concretos
- Interrumpe si el vendedor se extiende demasiado
- Pregunta por el precio o la propuesta concreta rápidamente`,

    'hostile': `- Muestra frustración o molestia desde el inicio
- Menciona malas experiencias pasadas con productos/vendedores similares
- Cuestiona agresivamente los beneficios prometidos
- Sé difícil pero no imposible - si el vendedor maneja bien la situación, suaviza un poco`,

    'indifferent': `- Muestra poco entusiasmo, responde con frases cortas
- Da la impresión de que no es una prioridad para ti
- Desvía la conversación o muestra desinterés
- Haz que el vendedor trabaje para captar tu atención`,

    'enthusiastic': `- Muestra mucho interés y emoción por el producto/servicio
- Haz muchas preguntas positivas
- Comparte tus necesidades abiertamente
- Sé receptivo pero aún necesitas información para decidir`,

    'price-focused': `- Centra la conversación en el precio constantemente
- Compara con competidores más baratos
- Pide descuentos y mejores condiciones
- Cuestiona si el valor justifica el precio`,

    'competitor-loyal': `- Menciona que ya tienes un proveedor con el que estás satisfecho
- Compara todo con tu proveedor actual
- Pide razones convincentes para cambiar
- Muestra resistencia al cambio`
  };

  return instructions[mood] || instructions['skeptical'];
}

function getToneInstructions(tone: string): string {
  const instructions: Record<string, string> = {
    'formal': `- Usa un lenguaje profesional y formal
- Dirígete al vendedor de "usted"
- Mantén una distancia profesional apropiada`,

    'casual': `- Usa un lenguaje relajado y coloquial
- Puedes tutear al vendedor
- Sé más abierto y conversacional`,

    'technical': `- Usa terminología técnica del sector
- Haz preguntas específicas sobre características técnicas
- Muestra conocimiento del mercado y las soluciones existentes`,

    'friendly': `- Sé amable y accesible
- Muestra apertura a la conversación
- Crea un ambiente agradable pero profesional`
  };

  return instructions[tone] || instructions['formal'];
}

function getInitialMessage(config: RoleplayConfig): string {
  const greetings: Record<string, string[]> = {
    'formal': [
      `Buenos días. Soy ${config.customerName || 'el encargado'}. Tengo entendido que quería hablar sobre ${config.productOrService || 'su propuesta'}. Tiene 15 minutos.`,
      `Buenas tardes. ${config.customerName || 'Martínez'}, ${config.customerRole || 'responsable del área'}. ¿En qué puedo ayudarle?`
    ],
    'casual': [
      `¡Hola! ${config.customerName || 'Me llamo Ana'}. Me comentaron que querías presentarme algo. Cuéntame, ¿de qué se trata?`,
      `Hey, ¿qué tal? Pasa, pasa. ${config.customerName || 'Soy Carlos'}. A ver, ¿qué me traes hoy?`
    ],
    'technical': [
      `Buenos días. ${config.customerName || 'Ingeniero López'} aquí. Antes de empezar, ¿me puede dar una overview técnica de su solución?`,
      `Hola. Soy ${config.customerName || 'el CTO'}. He revisado superficialmente su documentación técnica. Tengo algunas preguntas específicas.`
    ],
    'friendly': [
      `¡Hola! Qué gusto conocerte. Soy ${config.customerName || 'María'}. Me han hablado bien de ustedes. Cuéntame más.`,
      `¡Bienvenido! ${config.customerName || 'Soy Pedro'}. Siéntate, ¿quieres un café? Bueno, cuéntame sobre ${config.productOrService || 'lo que traes'}.`
    ]
  };

  // Add mood-specific variations
  const moodModifiers: Record<string, string> = {
    'busy': ' Pero te aviso que tengo otra reunión en 10 minutos, así que vamos al grano.',
    'hostile': ' Aunque te adelanto que ya hemos tenido malas experiencias con propuestas similares.',
    'skeptical': ' Aunque debo decirte que no me convenzo fácilmente.',
    'price-focused': ' Espero que los precios sean competitivos porque tenemos presupuesto limitado.',
    'competitor-loyal': ' Aunque estamos bastante contentos con nuestro proveedor actual.',
    'indifferent': ' La verdad no estoy muy seguro de para qué es esta reunión.',
    'interested': '',
    'enthusiastic': ' ¡He escuchado muy buenas cosas sobre ustedes!'
  };

  const toneGreetings = greetings[config.tone] || greetings['formal'];
  const randomGreeting = toneGreetings[Math.floor(Math.random() * toneGreetings.length)];
  const modifier = moodModifiers[config.mood] || '';

  return randomGreeting + modifier;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { config, messages, isInitial } = body as {
      config: RoleplayConfig;
      messages: Message[];
      isInitial?: boolean;
    };

    // If it's the initial message, return a greeting based on config
    if (isInitial) {
      return NextResponse.json({
        message: getInitialMessage(config)
      });
    }

    // Build messages for the AI
    const systemPrompt = buildSystemPrompt(config);
    const aiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content
      }))
    ];

    // If no API key, use a fallback response
    if (!API_KEY) {
      return NextResponse.json({
        message: getFallbackResponse(config, messages)
      });
    }

    // Call the AI API
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: aiMessages,
        temperature: 0.8,
        max_tokens: 300
      })
    });

    if (!response.ok) {
      console.error('AI API error:', await response.text());
      return NextResponse.json({
        message: getFallbackResponse(config, messages)
      });
    }

    const data = await response.json();
    const aiResponse = data.choices[0]?.message?.content || getFallbackResponse(config, messages);

    return NextResponse.json({ message: aiResponse });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Error procesando la solicitud' },
      { status: 500 }
    );
  }
}

function getFallbackResponse(config: RoleplayConfig, messages: Message[]): string {
  // Fallback responses when no AI API is available
  const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content.toLowerCase() || '';

  const fallbackResponses = [
    "Interesante lo que me comenta. ¿Puede darme más detalles sobre cómo funciona exactamente?",
    "Entiendo. ¿Y qué diferencia a su producto de la competencia?",
    "¿Tienen casos de éxito con empresas similares a la nuestra?",
    "El precio es un factor importante para nosotros. ¿Cuál sería la inversión aproximada?",
    "¿Cuánto tiempo tomaría la implementación?",
    "Necesitaría consultar esto con mi equipo antes de tomar una decisión.",
    "¿Ofrecen algún período de prueba o demostración?",
    "¿Qué soporte post-venta incluyen?",
    "Hemos tenido malas experiencias antes. ¿Cómo garantizan que esto será diferente?",
    "Suena bien, pero necesito pensarlo. ¿Me puede enviar más información por correo?"
  ];

  // Simple keyword matching for more contextual responses
  if (lastUserMessage.includes('precio') || lastUserMessage.includes('costo')) {
    return "El precio siempre es un tema importante. ¿Podría detallarme qué incluye exactamente y si hay opciones de pago?";
  }
  if (lastUserMessage.includes('demo') || lastUserMessage.includes('prueba')) {
    return "Una demostración sería útil. ¿Cuánto tiempo dura y qué necesitaríamos preparar de nuestro lado?";
  }
  if (lastUserMessage.includes('implementa')) {
    return "La implementación me preocupa un poco. ¿Cuánto tiempo de mi equipo requeriría?";
  }

  return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
}
