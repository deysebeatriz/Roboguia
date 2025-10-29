import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { BottomNavMenu } from './BottomNavMenu';
import { Mic, Camera, Volume2, Vibrate, Menu } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type VoiceCommand = 'onde-estou' | 'procurar' | 'guiar' | 'menu';

type ExplorationEvent = {
  id: string;
  time: string;
  message: string;
  type: 'obstacle' | 'object' | 'person' | 'info';
  priority: 'high' | 'low';
};

type MainCameraScreenProps = {
  onOpenToolsMenu: () => void;
  onOpenLocationManagement: () => void;
};

export function MainCameraScreen({ onOpenToolsMenu, onOpenLocationManagement }: MainCameraScreenProps) {
  const [isListening, setIsListening] = useState(false);
  const [events, setEvents] = useState<ExplorationEvent[]>([]);
  const [currentAlert, setCurrentAlert] = useState<string | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [hapticEnabled, setHapticEnabled] = useState(true);

  // Simula detecção contínua de obstáculos e objetos
  useEffect(() => {
    const obstacleMessages = [
      { message: 'Degrau à frente', type: 'obstacle' as const, priority: 'high' as const },
      { message: 'Poste à direita', type: 'obstacle' as const, priority: 'high' as const },
      { message: 'Buraco no chão', type: 'obstacle' as const, priority: 'high' as const },
    ];

    const explorationMessages = [
      { message: 'Pessoa caminhando à esquerda', type: 'person' as const, priority: 'low' as const },
      { message: 'Carro estacionado', type: 'object' as const, priority: 'low' as const },
      { message: 'Porta à direita', type: 'object' as const, priority: 'low' as const },
      { message: 'Árvore à esquerda', type: 'object' as const, priority: 'low' as const },
      { message: 'Lixeira à direita', type: 'object' as const, priority: 'low' as const },
      { message: 'Placa de sinalização', type: 'info' as const, priority: 'low' as const },
    ];

    const interval = setInterval(() => {
      const allMessages = [...obstacleMessages, ...explorationMessages];
      const randomMessage = allMessages[Math.floor(Math.random() * allMessages.length)];
      const now = new Date();
      const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

      const newEvent: ExplorationEvent = {
        id: Date.now().toString(),
        time,
        ...randomMessage,
      };

      setEvents(prev => [newEvent, ...prev.slice(0, 9)]);

      // Alertas de alta prioridade
      if (randomMessage.priority === 'high') {
        setCurrentAlert(randomMessage.message);
        
        // Simula vibração
        if (hapticEnabled && navigator.vibrate) {
          navigator.vibrate([200, 100, 200]);
        }
        
        // Simula feedback sonoro
        if (audioEnabled) {
          toast.error(`⚠️ ${randomMessage.message}`, {
            description: 'Cuidado!',
            duration: 3000,
          });
        }
        
        setTimeout(() => setCurrentAlert(null), 5000);
      } else if (audioEnabled && Math.random() > 0.7) {
        // Narração ocasional de baixa prioridade
        toast.info(randomMessage.message, {
          duration: 2000,
        });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [audioEnabled, hapticEnabled]);

  const handleVoiceCommand = () => {
    setIsListening(true);
    
    toast.info('🎤 Escutando...', {
      description: 'Diga "Onde estou?", "Procurar [objeto]", "Me guie para [local]" ou "Abrir menu"',
      duration: 3000,
    });
    
    setTimeout(() => {
      setIsListening(false);
      
      // Simula diferentes comandos aleatórios para demonstração
      const commands = [
        {
          type: 'location',
          message: '📍 Você está na Rua Augusta, 123 - Consolação, São Paulo. Virado para o Norte. Próximo: Padaria Bella e Farmácia São Paulo.',
        },
        {
          type: 'search',
          message: '🔍 Procurando por banheiro... Gire a câmera lentamente.',
        },
        {
          type: 'navigate',
          message: '🧭 Guiando para Casa. Sinalizador de áudio ativado. Caminhe em frente.',
        },
      ];
      
      const randomCommand = commands[Math.floor(Math.random() * commands.length)];
      
      toast.success('Comando reconhecido', {
        description: randomCommand.message,
        duration: 6000,
      });
    }, 2000);
  };

  const handleOpenMenu = () => {
    onOpenToolsMenu();
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col pb-20">
      {/* Header with Menu and Status */}
      <header className="p-4 border-b-4 border-white bg-black">
        <div className="max-w-2xl mx-auto space-y-3">
          {/* Top Row: Status and Settings */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-green-400 rounded-full animate-pulse border-2 border-white" />
              <span className="text-lg">Câmera Ativa</span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAudioEnabled(!audioEnabled)}
                className={`p-3 rounded-lg transition-colors border-2 ${
                  audioEnabled 
                    ? 'bg-green-400 text-black border-green-400' 
                    : 'bg-black text-white border-white'
                }`}
                aria-label="Toggle audio feedback"
              >
                <Volume2 size={24} />
              </button>
              <button
                onClick={() => setHapticEnabled(!hapticEnabled)}
                className={`p-3 rounded-lg transition-colors border-2 ${
                  hapticEnabled 
                    ? 'bg-green-400 text-black border-green-400' 
                    : 'bg-black text-white border-white'
                }`}
                aria-label="Toggle haptic feedback"
              >
                <Vibrate size={24} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Camera View */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          
          {/* Camera Viewport */}
          <div className="relative bg-neutral-900 rounded-2xl overflow-hidden border-4 border-white">
            <div className="aspect-[9/16] bg-neutral-900 relative">
              {/* Imagem simulando câmera de navegação */}
              <img
                src="https://images.unsplash.com/photo-1654719207981-26be39178c6e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwc3RyZWV0JTIwc2lkZXdhbGt8ZW58MXx8fHwxNzYxNjc3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Visualização da câmera"
                className="w-full h-full object-cover"
              />
              
              {/* Center Focus Frame */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-48 border-4 border-yellow-400 rounded-lg" />
              </div>
              
              {/* Corners for AR-like feel */}
              <div className="absolute top-4 left-4 w-12 h-12 border-l-4 border-t-4 border-white pointer-events-none" />
              <div className="absolute top-4 right-4 w-12 h-12 border-r-4 border-t-4 border-white pointer-events-none" />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-l-4 border-b-4 border-white pointer-events-none" />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-r-4 border-b-4 border-white pointer-events-none" />
              
              {/* Live Status */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none">
                <Badge className="bg-red-600 text-white border-4 border-white px-4 py-2 text-lg">
                  <span className="w-3 h-3 bg-white rounded-full mr-2 animate-pulse" />
                  AO VIVO
                </Badge>
              </div>
              
              {/* Current Alert Overlay */}
              {currentAlert && (
                <div className="absolute bottom-4 left-4 right-4 bg-red-600 text-white p-6 rounded-lg border-4 border-white shadow-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-red-600 text-2xl">!</span>
                    </div>
                    <p className="flex-1 text-xl">⚠️ CUIDADO: {currentAlert}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Exploration Log */}
          <div className="bg-neutral-900 rounded-xl p-5 border-4 border-white">
            <h3 className="mb-4 flex items-center gap-3 text-lg text-white">
              <span className="w-4 h-4 bg-blue-400 rounded-full animate-pulse border-2 border-white" />
              Detecções e Exploração Contínua
            </h3>
            
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {events.map((event) => (
                <div
                  key={event.id}
                  className={`flex items-start gap-3 p-4 rounded-lg border-2 ${
                    event.type === 'obstacle'
                      ? 'bg-red-600 border-white text-white'
                      : 'bg-neutral-800 border-white text-white'
                  }`}
                >
                  <span className="text-sm flex-shrink-0 mt-1 font-mono">
                    {event.time}
                  </span>
                  <p className="text-base flex-1">{event.message}</p>
                  {event.type === 'obstacle' && (
                    <Badge variant="outline" className="bg-white text-red-600 border-0 flex-shrink-0 text-base px-3 py-1">
                      ⚠️
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>


        </div>
      </div>

      {/* Bottom Navigation Menu */}
      <BottomNavMenu
        currentScreen="navigation"
        onNavigationClick={() => {}}
        onCameraClick={onOpenToolsMenu}
        onLocationsClick={onOpenLocationManagement}
      />
    </div>
  );
}
