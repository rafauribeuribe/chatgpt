'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import {
  SessionState,
  RoleplayConfig,
  Message,
  EvaluationResult
} from '@/types';

type SessionAction =
  | { type: 'SET_CONFIG'; payload: RoleplayConfig }
  | { type: 'START_SESSION' }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'END_SESSION' }
  | { type: 'SET_EVALUATING' }
  | { type: 'SET_EVALUATION'; payload: EvaluationResult }
  | { type: 'RESET_SESSION' };

const initialState: SessionState = {
  status: 'setup',
  config: null,
  messages: [],
  evaluation: null,
  startTime: null,
  endTime: null,
};

function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'SET_CONFIG':
      return { ...state, config: action.payload };
    case 'START_SESSION':
      return {
        ...state,
        status: 'active',
        startTime: new Date(),
        messages: []
      };
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload]
      };
    case 'END_SESSION':
      return {
        ...state,
        status: 'ended',
        endTime: new Date()
      };
    case 'SET_EVALUATING':
      return { ...state, status: 'evaluating' };
    case 'SET_EVALUATION':
      return {
        ...state,
        status: 'results',
        evaluation: action.payload
      };
    case 'RESET_SESSION':
      return initialState;
    default:
      return state;
  }
}

interface SessionContextType {
  state: SessionState;
  setConfig: (config: RoleplayConfig) => void;
  startSession: () => void;
  addMessage: (message: Message) => void;
  endSession: () => void;
  setEvaluating: () => void;
  setEvaluation: (evaluation: EvaluationResult) => void;
  resetSession: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, initialState);

  const setConfig = (config: RoleplayConfig) => {
    dispatch({ type: 'SET_CONFIG', payload: config });
  };

  const startSession = () => {
    dispatch({ type: 'START_SESSION' });
  };

  const addMessage = (message: Message) => {
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  };

  const endSession = () => {
    dispatch({ type: 'END_SESSION' });
  };

  const setEvaluating = () => {
    dispatch({ type: 'SET_EVALUATING' });
  };

  const setEvaluation = (evaluation: EvaluationResult) => {
    dispatch({ type: 'SET_EVALUATION', payload: evaluation });
  };

  const resetSession = () => {
    dispatch({ type: 'RESET_SESSION' });
  };

  return (
    <SessionContext.Provider value={{
      state,
      setConfig,
      startSession,
      addMessage,
      endSession,
      setEvaluating,
      setEvaluation,
      resetSession,
    }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
