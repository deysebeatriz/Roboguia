import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Mic, AlertTriangle, Camera } from 'lucide-react';

type Detection = {
  id: string;
  time: string;
  message: string;
  type: 'obstacle' | 'info';
};

export function ActiveNavigationScreen() {
  const [detections, setDetections] = useState<Detection[]>([
    { id: '1', time: '14:32', message: 'Pessoa caminhando à direita', type: 'info' },
    { id: '2', time: '14:31', message: 'Calçada livre à frente', type: 'info' },
  ]);
  const [currentAlert, setCurrentAlert] = useState<string | null>('Degrau detectado');

  useEffect(() => {
    // Simula detecções em tempo real
    const interval = setInterval(() => {
      const messages = [
        { message: 'Pessoa caminhando à esquerda', type: 'info' as const },
        { message: 'Poste detectado à direita', type: 'obstacle' as const },
        { message: 'Caminho livre', type: 'info' as const },
        { message: 'Veículo se aproximando', type: 'obstacle' as const },
      ];
      
      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      const now = new Date();
      const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      setDetections(prev => [
        { id: Date.now().toString(), time, ...randomMessage },
        ...prev.slice(0, 4)
      ]);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-4 pb-20">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header */}
        <div className="text-center py-4">
          <h1 className="text-2xl mb-2">Navegação Ativa</h1>
          <p className="text-sm text-neutral-400">Modo de segurança principal</p>
        </div>

        {/* Camera View Placeholder */}
        <Card className="bg-neutral-800 border-neutral-700 overflow-hidden">
          <div className="aspect-video bg-gradient-to-br from-neutral-700 to-neutral-800 flex items-center justify-center relative">
            <Camera size={64} className="text-neutral-600" />
            <div className="absolute inset-0 border-2 border-dashed border-neutral-600 m-4 rounded-lg" />
            <p className="absolute bottom-4 text-sm text-neutral-400">Visualização da Câmera Ativa</p>
          </div>
        </Card>

        {/* Alert Box */}
        {currentAlert && (
          <Card className="bg-amber-900/20 border-amber-700 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="text-amber-500 flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="text-amber-500 mb-1">ALERTA</h3>
                <p className="text-neutral-200">{currentAlert}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Voice Command Button */}
        <Button
          className="w-full bg-neutral-700 hover:bg-neutral-600 text-white py-6 text-lg"
          onClick={() => alert('Comando de voz ativado')}
        >
          <Mic className="mr-2" size={24} />
          Falar Comando
        </Button>

        {/* Real-time Detections Log */}
        <Card className="bg-neutral-800 border-neutral-700 p-4">
          <h3 className="mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Detecções em Tempo Real
          </h3>
          <div className="space-y-2">
            {detections.map((detection) => (
              <div
                key={detection.id}
                className="flex items-start gap-3 p-3 bg-neutral-900/50 rounded-lg"
              >
                <span className="text-xs text-neutral-500 flex-shrink-0 mt-1">
                  {detection.time}
                </span>
                <p className="text-sm flex-1">{detection.message}</p>
                {detection.type === 'obstacle' && (
                  <Badge variant="outline" className="bg-amber-900/20 text-amber-500 border-amber-700 flex-shrink-0">
                    Obstáculo
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
