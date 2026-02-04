'use client';

import { useSession } from '@/context/SessionContext';

export default function EvaluationResults() {
  const { state, resetSession } = useSession();
  const { evaluation } = state;

  if (state.status === 'evaluating') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Evaluando tu desempeño...
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Analizando la conversación y generando feedback
          </p>
        </div>
      </div>
    );
  }

  if (!evaluation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <p className="text-gray-500">No hay evaluación disponible</p>
          <button
            onClick={resetSession}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg"
          >
            Nueva Sesión
          </button>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 dark:text-green-400';
    if (score >= 6) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBackground = (score: number) => {
    if (score >= 8) return 'bg-green-500';
    if (score >= 6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Resultados de la Evaluación
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Aquí está el análisis de tu sesión de roleplay
          </p>
        </div>

        {/* Overall Score */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg mb-6 text-center">
          <h2 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-4">
            Puntuación General
          </h2>
          <div className={`text-7xl font-bold ${getScoreColor(evaluation.overallScore)}`}>
            {evaluation.overallScore.toFixed(1)}
          </div>
          <div className="text-2xl text-gray-400">/10</div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mt-6">
            <div
              className={`h-3 rounded-full transition-all duration-1000 ${getScoreBackground(evaluation.overallScore)}`}
              style={{ width: `${evaluation.overallScore * 10}%` }}
            />
          </div>
        </div>

        {/* Criteria Scores */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Puntuación por Criterio
          </h2>
          <div className="space-y-4">
            {evaluation.criteria.map((criterion, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {criterion.name}
                  </span>
                  <span className={`text-sm font-bold ${getScoreColor(criterion.score)}`}>
                    {criterion.score}/10
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${getScoreBackground(criterion.score)}`}
                    style={{ width: `${criterion.score * 10}%`, transitionDelay: `${index * 100}ms` }}
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {criterion.feedback}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths & Areas for Improvement */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-green-600 dark:text-green-400 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Fortalezas
            </h2>
            <ul className="space-y-2">
              {evaluation.strengths.map((strength, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="text-green-500 mt-1">•</span>
                  {strength}
                </li>
              ))}
            </ul>
          </div>

          {/* Areas for Improvement */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-amber-600 dark:text-amber-400 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Áreas de Mejora
            </h2>
            <ul className="space-y-2">
              {evaluation.areasForImprovement.map((area, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="text-amber-500 mt-1">•</span>
                  {area}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Resumen
          </h2>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            {evaluation.summary}
          </p>
        </div>

        {/* Recommendations */}
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 shadow-lg mb-6 text-white">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Recomendaciones para Mejorar
          </h2>
          <ol className="space-y-3">
            {evaluation.recommendations.map((recommendation, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </span>
                <span className="text-sm">{recommendation}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={resetSession}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg transition-all"
          >
            Nueva Sesión de Práctica
          </button>
          <button
            onClick={() => window.print()}
            className="px-8 py-4 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-semibold rounded-xl shadow-lg transition-all border border-gray-200 dark:border-gray-700"
          >
            Imprimir Resultados
          </button>
        </div>
      </div>
    </div>
  );
}
