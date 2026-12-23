import { useEffect, useState } from 'react';
import { codeCreateur } from '@/lib/createur';

/** Bandeau du code créateur, même texte que CreatorCode.astro sur batup.fr. Rien sans code. */
export function CreatorCodeBar() {
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => setCode(codeCreateur()), []);
  if (!code) return null;
  return (
    <div role="status" className="bg-gray-900 px-4 py-2 text-center text-sm text-white">
      Code créateur <strong>{code}</strong> appliqué : 1 mois d’essai gratuit sur BatUp.
    </div>
  );
}
