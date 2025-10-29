import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { BottomNavMenu } from './BottomNavMenu';
import { Mic, Camera, Volume2, Vibrate, Menu, Eye, List, Store, Navigation } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { ICON_SIZES } from './DesignSystem';
import { AudioFeedback } from './AudioFeedback';

type VoiceCommand = 'onde-estou' | 'procurar' | 'guiar' | 'menu';

type ExplorationEvent = {
  id: string;
  time: string;
  message: string;
  type: 'obstacle' | 'object' | 'person' | 'info';
  priority: 'high' | 'low';
};

type Place = {
  name: string;
  type: string;
  distanceMeters: number;
  direction: 'à esquerda' | 'à direita' | 'em frente' | 'atrás';
};

type MainCameraScreenProps = {
  onOpenToolsMenu: () => void;
  onOpenLocationManagement: () => void;
  onNavigateToPlace?: (destination: { name: string; address: string; distance: string }) => void;
};

export function MainCameraScreen({ onOpenToolsMenu, onOpenLocationManagement, onNavigateToPlace }: MainCameraScreenProps) {
  const [isListening, setIsListening] = useState(false);
  const [events, setEvents] = useState<ExplorationEvent[]>([]);
  const [currentAlert, setCurrentAlert] = useState<string | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentEnvironmentDescription, setCurrentEnvironmentDescription] = useState('');
  const [nearbyPlaces, setNearbyPlaces] = useState<Place[]>([
    { name: 'Farmácia São Paulo', type: 'Farmácia', distanceMeters: 50, direction: 'à esquerda' },
    { name: 'Padaria Bella Vista', type: 'Padaria', distanceMeters: 80, direction: 'à direita' },
    { name: 'Supermercado Preço Bom', type: 'Supermercado', distanceMeters: 120, direction: 'em frente' },
    { name: 'Banco do Brasil', type: 'Banco', distanceMeters: 150, direction: 'à esquerda' },
    { name: 'Café e Companhia', type: 'Café', distanceMeters: 200, direction: 'à direita' },
  ]);

  // Sincroniza o estado de áudio com o AudioFeedback
  useEffect(() => {
    AudioFeedback.setEnabled(audioEnabled);
  }, [audioEnabled]);

  // Anuncia a tela principal ao entrar
  useEffect(() => {
    setTimeout(() => {
      AudioFeedback.speak('Tela principal. Câmera ativa. Explore ao seu redor com as abas de visualização');
    }, 500);
  }, []);

  // Descrições dinâmicas do ambiente
  useEffect(() => {
    const environmentDescriptions = [
      'Você está em uma calçada larga com movimento moderado de pedestres. À sua frente há uma faixa de pedestres. O clima está ensolarado e a visibilidade é boa.',
      'Caminhando por uma rua tranquila com árvores dos dois lados. A calçada está em bom estado. Brisa suave e temperatura agradável.',
      'Você está próximo a uma esquina movimentada. Há semáforo à frente. Muitos carros passando. Movimento intenso de pedestres.',
      'Área comercial com várias lojas ao redor. Calçada estreita. Algumas pessoas paradas conversando à direita.',
      'Passando por uma praça arborizada à esquerda. Sons de pássaros. Ambiente tranquilo. Calçada ampla e livre.',
      'Aproximando-se de um ponto de ônibus. Algumas pessoas aguardando. Fluxo constante de veículos na rua.',
      'Região residencial silenciosa. Poucas pessoas na rua. Você pode ouvir latidos de cachorros ao longe.',
      'Entrando em uma área mais movimentada. Música ambiente de alguma loja próxima. Cheiro de comida no ar.',
    ];

    // Define descrição inicial
    const randomIndex = Math.floor(Math.random() * environmentDescriptions.length);
    setCurrentEnvironmentDescription(environmentDescriptions[randomIndex]);

    // Muda descrição periodicamente (a cada 12 segundos)
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * environmentDescriptions.length);
      setCurrentEnvironmentDescription(environmentDescriptions[randomIndex]);
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  // Simula movimento do usuário - atualiza distâncias dos estabelecimentos
  useEffect(() => {
    const interval = setInterval(() => {
      setNearbyPlaces(prevPlaces => {
        return prevPlaces.map(place => {
          // Simula caminhada: reduz distância em 2 metros por segundo
          let newDistance = place.distanceMeters - 2;
          let newDirection = place.direction;

          // Se passou pelo estabelecimento (distância < 0), ele fica para trás
          if (newDistance < 0) {
            newDistance = Math.abs(newDistance);
            newDirection = 'atrás';
          }

          // Se o estabelecimento está muito para trás, reposiciona-o à frente
          if (newDirection === 'atrás' && newDistance > 100) {
            const directions: Array<'à esquerda' | 'à direita' | 'em frente'> = ['à esquerda', 'à direita', 'em frente'];
            newDirection = directions[Math.floor(Math.random() * directions.length)];
            newDistance = 150 + Math.random() * 100; // Nova distância entre 150-250m
          }

          // Alerta quando estiver muito próximo de um estabelecimento importante
          if (newDistance < 10 && newDistance > 8 && place.direction !== 'atrás') {
            if (audioEnabled) {
              AudioFeedback.speak(`Chegando em ${place.name}. ${Math.round(newDistance)} metros ${newDirection}`);
              toast.info(`📍 Chegando em ${place.name}`, {
                description: `${place.type} - ${Math.round(newDistance)}m ${newDirection}`,
                duration: 2000,
              });
            }
          }

          return {
            ...place,
            distanceMeters: newDistance,
            direction: newDirection,
          };
        });
      });
    }, 1000); // Atualiza a cada segundo

    return () => clearInterval(interval);
  }, [audioEnabled]);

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
          AudioFeedback.announceAlert(randomMessage.message);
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

  // Função para feedback sonoro
  const speak = (text: string) => {
    if (!audioEnabled) return;
    AudioFeedback.speak(text);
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
                onClick={() => {
                  const newState = !audioEnabled;
                  setAudioEnabled(newState);
                  if (newState) {
                    // Anuncia que o áudio foi ativado (mas só depois que a mudança for aplicada)
                    setTimeout(() => {
                      AudioFeedback.speak('Áudio ativado');
                    }, 100);
                  }
                  toast.info(newState ? '🔊 Áudio ativado' : '🔇 Áudio desativado', {
                    duration: 2000,
                  });
                }}
                className={`p-3 rounded-lg transition-colors border-2 ${
                  audioEnabled 
                    ? 'bg-green-400 text-black border-green-400' 
                    : 'bg-black text-white border-white'
                }`}
                aria-label="Toggle audio feedback"
              >
                <Volume2 size={ICON_SIZES.md} />
              </button>
              <button
                onClick={() => {
                  const newState = !hapticEnabled;
                  setHapticEnabled(newState);
                  if (navigator.vibrate) {
                    navigator.vibrate(newState ? [100, 50, 100] : 50);
                  }
                  AudioFeedback.announceAction(newState ? 'Vibração ativada' : 'Vibração desativada');
                  toast.info(newState ? '📳 Vibração ativada' : '📵 Vibração desativada', {
                    duration: 2000,
                  });
                }}
                className={`p-3 rounded-lg transition-colors border-2 ${
                  hapticEnabled 
                    ? 'bg-green-400 text-black border-green-400' 
                    : 'bg-black text-white border-white'
                }`}
                aria-label="Toggle haptic feedback"
              >
                <Vibrate size={ICON_SIZES.md} />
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
                <div className="absolute bottom-4 left-4 right-4 bg-gradient-to-r from-red-600 via-red-500 to-red-600 text-white p-6 rounded-2xl border-4 border-yellow-300 shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-yellow-300 to-yellow-400 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg animate-pulse">
                      <span className="text-red-600 text-3xl">⚠</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs uppercase tracking-wider opacity-90 mb-1">Alerta de Segurança</p>
                      <p className="text-lg">CUIDADO: {currentAlert}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tabs: Ao Meu Redor e Detecções */}
          <Tabs defaultValue="around" className="w-full mb-6">
            <TabsList className="w-full bg-neutral-900 grid grid-cols-2 gap-3 rounded-xl">
              <TabsTrigger 
                value="around" 
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-white border-3 border-white data-[state=active]:border-blue-400 py-4 px-4 rounded-lg"
              >
                <Eye size={ICON_SIZES.sm} className="mr-2" />
                Ao Meu Redor
              </TabsTrigger>
              <TabsTrigger 
                value="detections" 
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-white border-3 border-white data-[state=active]:border-blue-400 py-4 px-4 rounded-lg"
              >
                <List size={ICON_SIZES.sm} className="mr-2" />
                Detecções
              </TabsTrigger>
            </TabsList>

            {/* Tab: Ao Meu Redor */}
            <TabsContent value="around" className="mt-9 space-y-4">
              {/* Descrição do Ambiente */}
              <Card className="bg-gradient-to-r from-purple-600 to-purple-700 border-4 border-purple-400 p-5">
                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center flex-shrink-0">
                    <Eye size={ICON_SIZES.md} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white mb-2 text-lg">Descrição do Ambiente</h3>
                    <p className="text-white opacity-90">
                      {currentEnvironmentDescription}
                    </p>
                  </div>

                </div>
              </Card>

              {/* Estabelecimentos Próximos */}
              <Card className="bg-neutral-900 border-4 border-white p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="flex items-center gap-3 text-lg text-white">
                    <Store size={ICON_SIZES.md} className="text-blue-400" />
                    Estabelecimentos Próximos
                  </h3>
                  <Button
                    onClick={() => {
                      const announcement = nearbyPlaces
                        .filter(p => p.direction !== 'atrás')
                        .sort((a, b) => a.distanceMeters - b.distanceMeters)
                        .map(p => `${p.name}, ${p.type}, ${Math.round(p.distanceMeters)} metros ${p.direction}`)
                        .join('. ');
                      speak(announcement);
                      if (hapticEnabled && navigator.vibrate) {
                        navigator.vibrate(50);
                      }
                    }}
                    size="lg"
                    className="bg-yellow-500 hover:bg-yellow-400 border-4 border-yellow-300 text-black flex-shrink-0 shadow-lg p-4"
                  >
                    <Volume2 size={ICON_SIZES.md} />
                  </Button>
                </div>
                <div className="space-y-3">
                  {nearbyPlaces
                    .filter(p => p.direction !== 'atrás')
                    .sort((a, b) => a.distanceMeters - b.distanceMeters)
                    .map((place, index) => {
                      const distanceText = `${Math.round(place.distanceMeters)}m ${place.direction}`;
                      return (
                        <div key={index} className="flex items-center justify-between p-4 bg-neutral-800 border-3 border-neutral-600 rounded-lg">
                          <div className="flex-1 min-w-0">
                            <p className="text-white truncate mb-2 text-base">{place.name}</p>
                            <div className="flex gap-2 items-center flex-wrap">
                              <Badge className="bg-blue-600 text-white border-0 px-3 py-1 text-base">
                                {place.type}
                              </Badge>
                              <span className="text-white opacity-70 text-base">{distanceText}</span>
                            </div>
                          </div>
                          <Button
                            onClick={() => {
                              if (onNavigateToPlace) {
                                onNavigateToPlace({
                                  name: place.name,
                                  address: place.type,
                                  distance: distanceText
                                });
                                toast.success('Navegação Iniciada', {
                                  description: `Guiando para ${place.name}`,
                                  duration: 3000,
                                });
                                if (hapticEnabled && navigator.vibrate) {
                                  navigator.vibrate([100, 50, 100]);
                                }
                              }
                            }}
                            size="lg"
                            variant="outline"
                            className="bg-green-600 hover:bg-green-500 border-3 border-green-400 text-white flex-shrink-0 ml-3 p-4"
                          >
                            <Navigation size={ICON_SIZES.md} />
                          </Button>
                        </div>
                      );
                    })}
                </div>
              </Card>
            </TabsContent>

            {/* Tab: Detecções */}
            <TabsContent value="detections" className="mt-9">
              <div className="bg-neutral-900 rounded-xl p-5 border-4 border-white">
                <h3 className="mb-4 flex items-center gap-3 text-lg text-white">
                  <span className="w-4 h-4 bg-blue-400 rounded-full animate-pulse border-2 border-white" />
                  Detecções em Tempo Real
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
            </TabsContent>
          </Tabs>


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
