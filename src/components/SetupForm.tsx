'use client';

import { useState } from 'react';
import {
  RoleplayConfig,
  CompanyContext,
  ConversationTone,
  InterlocutorMood,
  SessionType,
  TONE_LABELS,
  MOOD_LABELS,
  MOOD_DESCRIPTIONS,
  SESSION_TYPE_LABELS,
} from '@/types';
import { useSession } from '@/context/SessionContext';
import ContextUploader from './ContextUploader';

export default function SetupForm() {
  const { setConfig, startSession } = useSession();
  const [contexts, setContexts] = useState<CompanyContext[]>([]);
  const [formData, setFormData] = useState({
    sessionType: 'sales-meeting' as SessionType,
    tone: 'formal' as ConversationTone,
    mood: 'skeptical' as InterlocutorMood,
    customerName: '',
    customerRole: '',
    customerCompany: '',
    productOrService: '',
    additionalInstructions: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const config: RoleplayConfig = {
      ...formData,
      companyContexts: contexts,
    };

    setConfig(config);
    startSession();
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Sales Training Roleplay
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Configura tu sesión de entrenamiento de ventas
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Session Type */}
        <section className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Tipo de Sesión
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(Object.keys(SESSION_TYPE_LABELS) as SessionType[]).map((type) => (
              <label
                key={type}
                className={`relative flex cursor-pointer rounded-lg border p-4 transition-all ${
                  formData.sessionType === type
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="sessionType"
                  value={type}
                  checked={formData.sessionType === type}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {SESSION_TYPE_LABELS[type]}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {type === 'sales-meeting'
                      ? 'Practica una cita comercial completa'
                      : 'Enfócate en superar objeciones difíciles'}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Context Upload */}
        <section className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Contexto de la Empresa
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Agrega información sobre tu empresa, productos o servicios para que el roleplay sea más realista.
          </p>
          <ContextUploader contexts={contexts} setContexts={setContexts} />
        </section>

        {/* Customer Details */}
        <section className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Detalles del Cliente (Simulado)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nombre del Cliente
              </label>
              <input
                type="text"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                placeholder="Ej: María García"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Cargo
              </label>
              <input
                type="text"
                name="customerRole"
                value={formData.customerRole}
                onChange={handleChange}
                placeholder="Ej: Directora de Compras"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Empresa del Cliente
              </label>
              <input
                type="text"
                name="customerCompany"
                value={formData.customerCompany}
                onChange={handleChange}
                placeholder="Ej: TechCorp S.A."
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Producto/Servicio a Vender
              </label>
              <input
                type="text"
                name="productOrService"
                value={formData.productOrService}
                onChange={handleChange}
                placeholder="Ej: Software de gestión empresarial"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </section>

        {/* Tone Selection */}
        <section className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Tono de la Conversación
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {(Object.keys(TONE_LABELS) as ConversationTone[]).map((tone) => (
              <label
                key={tone}
                className={`flex items-center justify-center cursor-pointer rounded-lg border p-3 transition-all ${
                  formData.tone === tone
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 text-gray-700 dark:text-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="tone"
                  value={tone}
                  checked={formData.tone === tone}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span className="text-sm font-medium">{TONE_LABELS[tone]}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Mood Selection */}
        <section className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Estado de Ánimo del Interlocutor
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(Object.keys(MOOD_LABELS) as InterlocutorMood[]).map((mood) => (
              <label
                key={mood}
                className={`flex flex-col cursor-pointer rounded-lg border p-4 transition-all ${
                  formData.mood === mood
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="mood"
                  value={mood}
                  checked={formData.mood === mood}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {MOOD_LABELS[mood]}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {MOOD_DESCRIPTIONS[mood]}
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Additional Instructions */}
        <section className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Instrucciones Adicionales (Opcional)
          </h2>
          <textarea
            name="additionalInstructions"
            value={formData.additionalInstructions}
            onChange={handleChange}
            rows={3}
            placeholder="Ej: El cliente mencionó en una llamada anterior que tuvo problemas con su proveedor actual..."
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </section>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            type="submit"
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg transition-all transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-500/50"
          >
            Iniciar Roleplay
          </button>
        </div>
      </form>
    </div>
  );
}
