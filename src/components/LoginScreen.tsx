import React from 'react';
import { Users, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useDrawStore } from '@/hooks/use-draw-store';
export function LoginScreen() {
  const buyers = useDrawStore(s => s.buyers);
  const login = useDrawStore(s => s.login);
  return (
    <div className="flex items-center justify-center py-12">
      <Card className="w-full max-w-2xl bg-white/80 backdrop-blur-sm border-festive-red/20 shadow-lg animate-fade-in">
        <CardHeader>
          <CardTitle className="text-2xl md:text-3xl text-center text-festive-green flex items-center justify-center gap-3">
            <Users className="w-8 h-8" />
            Qui est-ce qui joue ?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-festive-green/80 mb-8">
            Sélectionne ton nom pour lancer la roue !
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {buyers.map(({ name, status }) => (
              <button
                key={name}
                onClick={() => login(name)}
                disabled={status === 'drawn'}
                className={cn(
                  "p-4 rounded-lg text-center font-bold transition-all duration-200 border-2",
                  status === 'drawn' 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed relative' 
                    : 'bg-white hover:shadow-lg hover:-translate-y-1 border-transparent hover:border-festive-gold',
                )}
              >
                {name}
                {status === 'drawn' && (
                  <div className="absolute top-1 right-1 text-festive-green">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}