import { useState, useEffect } from 'react';

export function useAuth() {
  // Pour l'instant, on simule un utilisateur connecté pour débloquer l'affichage
  const [user, setUser] = useState<{ id: string; name: string; role?: string } | null>({ id: '1', name: 'Étudiant', role: 'student' });
  const [loading, setLoading] = useState(false);

  return {
    user,
    loading,
    authenticated: true,
    login: () => {},
    logout: () => {}
  };
}