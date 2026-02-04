# Sales Training Roleplay

Aplicación de entrenamiento para vendedores con roleplay interactivo, reconocimiento de voz y evaluación con IA.

## Características

- **Configuración personalizada**: Define el tipo de sesión (cita comercial o manejo de objeciones), tono de conversación y estado de ánimo del cliente simulado.
- **Contexto de empresa**: Carga archivos, URLs o texto con información sobre tu empresa y productos para que el roleplay sea más realista.
- **Conversación por voz**: Usa el micrófono para hablar con el cliente simulado (Speech-to-Text) y escucha sus respuestas (Text-to-Speech).
- **Roleplay con IA**: El cliente es simulado por IA que mantiene consistentemente el personaje y mood configurado.
- **Evaluación detallada**: Al finalizar, recibe una calificación en 10 criterios de ventas, fortalezas, áreas de mejora y recomendaciones.

## Requisitos

- Node.js 18+
- npm o yarn
- (Opcional) API key de OpenAI o proveedor compatible

## Instalación

```bash
# Clonar el repositorio
git clone <url-del-repo>
cd chatgpt

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env.local
# Edita .env.local y agrega tu API key

# Ejecutar en desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Uso sin API Key

La aplicación funciona sin API key usando respuestas pre-definidas. La experiencia será limitada pero permite probar la interfaz y el flujo general.

## Configuración de la API

La aplicación soporta cualquier API compatible con OpenAI:

```env
OPENAI_API_KEY=sk-your-key
# O para proveedores alternativos:
AI_API_KEY=your-key
AI_API_URL=https://api.provider.com/v1/chat/completions
AI_MODEL=model-name
```

## Criterios de Evaluación

El sistema evalúa al vendedor en:

1. Apertura y rapport
2. Identificación de necesidades
3. Presentación de valor
4. Manejo de objeciones
5. Técnicas de cierre
6. Escucha activa
7. Comunicación clara
8. Conocimiento del producto
9. Empatía y conexión
10. Profesionalismo

## Estados de Ánimo del Cliente

- **Interesado**: Cliente receptivo que hace preguntas constructivas
- **Escéptico**: Duda de las afirmaciones y pide pruebas
- **Ocupado**: Tiene poco tiempo, quiere ir al grano
- **Hostil**: Molesto o con actitud defensiva
- **Indiferente**: No muestra mucho interés
- **Entusiasta**: Muy receptivo y emocionado
- **Enfocado en precio**: Se centra en costos y descuentos
- **Leal a competencia**: Satisfecho con su proveedor actual

## Tecnologías

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Web Speech API (Speech-to-Text y Text-to-Speech)
- OpenAI API (o compatible)

## Estructura del Proyecto

```
src/
├── app/
│   ├── api/
│   │   ├── chat/          # API del roleplay
│   │   ├── evaluate/      # API de evaluación
│   │   └── fetch-url/     # API para cargar URLs
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ContextUploader.tsx
│   ├── EvaluationResults.tsx
│   ├── RoleplaySession.tsx
│   └── SetupForm.tsx
├── context/
│   └── SessionContext.tsx
├── hooks/
│   └── useSpeech.ts
└── types/
    └── index.ts
```

## Scripts

```bash
npm run dev      # Desarrollo
npm run build    # Build de producción
npm run start    # Servidor de producción
npm run lint     # Verificar código
```

## Licencia

MIT
