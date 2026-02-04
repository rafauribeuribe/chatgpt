'use client';

import { useSession } from '@/context/SessionContext';
import SetupForm from '@/components/SetupForm';
import RoleplaySession from '@/components/RoleplaySession';
import EvaluationResults from '@/components/EvaluationResults';

export default function Home() {
  const { state } = useSession();

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {state.status === 'setup' && <SetupForm />}
      {state.status === 'active' && <RoleplaySession />}
      {(state.status === 'evaluating' || state.status === 'results' || state.status === 'ended') && (
        <EvaluationResults />
      )}
    </main>
  );
}
