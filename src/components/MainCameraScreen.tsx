import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { BottomNavMenu } from './BottomNavMenu';
import { Mic, Camera, Volume2, Vibrate, Menu, Eye, List, Store, Navigation, AlertTriangle } from 'lucide-react';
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

type Alert = {
  id: string;
  message: string;
  type: 'danger' | 'warning' | 'info';
  timestamp: number;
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
  const [events, setEvents] = useState<ExplorationEvent[]>([
    { id: '1', time: '14:32', message: 'Pessoa caminhando à direita', type: 'person', priority: 'low' },
    { id: '2', time: '14:31', message: 'Calçada livre à frente', type: 'info', priority: 'low' },
  ]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [hapticEnabled, setHapticEnabled] = useState(true);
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
      AudioFeedback.speak('Tela principal. Câmera ativa. Explore ao seu redor');
    }, 500);
  }, []);

  // Função para adicionar alerta dinâmico
  const addAlert = (message: string, type: 'danger' | 'warning' | 'info', duration: number = 5000) => {
    const alertId = Date.now().toString();
    const newAlert: Alert = {
      id: alertId,
      message,
      type,
      timestamp: Date.now()
    };
    
    setAlerts(prev => [...prev, newAlert]);
    
    // Feedback sonoro com interrupção baseada no tipo
    const interrupt = type === 'danger';
    if (audioEnabled) {
      AudioFeedback.speak(message, { interrupt });
    }
    
    // Vibração tátil
    if (hapticEnabled && navigator.vibrate) {
      if (type === 'danger') {
        navigator.vibrate([200, 100, 200]); // Padrão mais intenso
      } else if (type === 'warning') {
        navigator.vibrate(100);
      }
    }
    
    // Remove o alerta após a duração
    setTimeout(() => {
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    }, duration);
  };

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
            addAlert(`Chegando em ${place.name}. ${Math.round(newDistance)} metros ${newDirection}`, 'info', 3000);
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
  }, [audioEnabled, hapticEnabled]);

  // Simula detecção contínua de obstáculos e objetos (1-2 segundos)
  useEffect(() => {
    const obstacleMessages = [
      { message: 'Degrau à frente', type: 'obstacle' as const, priority: 'high' as const, alert: 'PERIGO! Degrau à frente - Cuidado!', alertType: 'danger' as const },
      { message: 'Poste à direita', type: 'obstacle' as const, priority: 'high' as const, alert: 'PERIGO! Poste à direita - Desvie!', alertType: 'danger' as const },
      { message: 'Buraco no chão', type: 'obstacle' as const, priority: 'high' as const, alert: 'PERIGO! Buraco no chão - Pare!', alertType: 'danger' as const },
      { message: 'Obstáculo baixo à frente', type: 'obstacle' as const, priority: 'high' as const, alert: 'PERIGO! Obstáculo baixo - Atenção!', alertType: 'danger' as const },
      { message: 'Desnível na calçada', type: 'obstacle' as const, priority: 'high' as const, alert: 'Atenção! Desnível detectado', alertType: 'warning' as const },
    ];

    const explorationMessages = [
      { message: 'Pessoa caminhando à esquerda', type: 'person' as const, priority: 'low' as const, alert: 'Pessoa à esquerda', alertType: 'info' as const },
      { message: 'Carro estacionado', type: 'object' as const, priority: 'low' as const, alert: null, alertType: null },
      { message: 'Porta à direita', type: 'object' as const, priority: 'low' as const, alert: null, alertType: null },
      { message: 'Árvore à esquerda', type: 'object' as const, priority: 'low' as const, alert: null, alertType: null },
      { message: 'Lixeira à direita', type: 'object' as const, priority: 'low' as const, alert: 'Lixeira à direita', alertType: 'info' as const },
      { message: 'Placa de sinalização', type: 'info' as const, priority: 'low' as const, alert: null, alertType: null },
      { message: 'Ciclista passando', type: 'person' as const, priority: 'low' as const, alert: 'Atenção! Ciclista passando', alertType: 'warning' as const },
      { message: 'Calçada livre', type: 'info' as const, priority: 'low' as const, alert: null, alertType: null },
      { message: 'Banco no caminho', type: 'obstacle' as const, priority: 'high' as const, alert: 'PERIGO! Banco no caminho - Desvie!', alertType: 'danger' as const },
      { message: 'Cachorro à direita', type: 'object' as const, priority: 'low' as const, alert: 'Cachorro à direita', alertType: 'info' as const },
    ];

    const interval = setInterval(() => {
      const allMessages = [...obstacleMessages, ...explorationMessages];
      const randomMessage = allMessages[Math.floor(Math.random() * allMessages.length)];
      const now = new Date();
      const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

      const newEvent: ExplorationEvent = {
        id: Date.now().toString(),
        time,
        message: randomMessage.message,
        type: randomMessage.type,
        priority: randomMessage.priority,
      };

      setEvents(prev => [newEvent, ...prev.slice(0, 9)]);

      // Alertas sonoros e visuais
      if (randomMessage.alert && randomMessage.alertType) {
        addAlert(randomMessage.alert, randomMessage.alertType, randomMessage.alertType === 'danger' ? 5000 : 3000);
      }
    }, Math.random() * 1000 + 1000); // Intervalo variável entre 1-2 segundos

    return () => clearInterval(interval);
  }, [audioEnabled, hapticEnabled]);

  // Cleanup ao desmontar o componente
  useEffect(() => {
    return () => {
      // Cancela qualquer fala ativa
      AudioFeedback.stop();
      // Limpa todos os alertas
      setAlerts([]);
    };
  }, []);

  // Função para feedback sonoro
  const speak = (text: string) => {
    if (!audioEnabled) return;
    AudioFeedback.speak(text);
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 pb-20">
      <div className="max-w-2xl mx-auto space-y-4">
        
        {/* Floating Alerts - Position Fixed at Top */}
        {alerts.length > 0 && (
          <div className="fixed top-4 left-4 right-4 z-50 max-w-2xl mx-auto space-y-2">
            {alerts.map((alert) => (
              <Card 
                key={alert.id}
                className={`
                  ${alert.type === 'danger' ? 'bg-red-900 border-red-400' : ''}
                  ${alert.type === 'warning' ? 'bg-yellow-900 border-yellow-400' : ''}
                  ${alert.type === 'info' ? 'bg-green-900 border-green-400' : ''}
                  border-3 p-3 animate-in slide-in-from-top-2 duration-300 shadow-2xl
                `}
              >
                <div className="flex items-center gap-2">
                  {alert.type === 'danger' && <AlertTriangle className="text-red-300 flex-shrink-0" size={24} />}
                  {alert.type === 'warning' && <AlertTriangle className="text-yellow-300 flex-shrink-0" size={24} />}
                  {alert.type === 'info' && <div className="text-green-300 flex-shrink-0 text-xl">✅</div>}
                  <p className="text-white flex-1">{alert.message}</p>
                  <Volume2 size={18} className="text-white flex-shrink-0 opacity-70" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Header - Compact */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
            <h1 className="text-3xl">Câmera Ativa</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                const newState = !audioEnabled;
                setAudioEnabled(newState);
                AudioFeedback.setEnabled(newState);
                
                if (newState) {
                  setTimeout(() => {
                    AudioFeedback.speak('Áudio ativado');
                  }, 100);
                  toast.success('✅ Áudio ativado', {
                    duration: 2000,
                  });
                } else {
                  toast.info('🔇 Áudio desativado', {
                    duration: 2000,
                  });
                }
              }}
              variant="outline"
              size="sm"
              className={`${audioEnabled ? 'bg-blue-600 border-blue-400' : 'bg-neutral-700 border-neutral-500'} hover:bg-blue-500 border-2 text-white`}
              title={audioEnabled ? 'Desativar áudio' : 'Ativar áudio'}
            >
              <Volume2 size={ICON_SIZES.sm} />
            </Button>
            <Button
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
              variant="outline"
              size="sm"
              className={`${hapticEnabled ? 'bg-blue-600 border-blue-400' : 'bg-neutral-700 border-neutral-500'} hover:bg-blue-500 border-2 text-white`}
              title={hapticEnabled ? 'Desativar vibração' : 'Ativar vibração'}
            >
              <Vibrate size={ICON_SIZES.sm} />
            </Button>
          </div>
        </div>

        {/* Camera View */}
        <Card className="bg-neutral-900 border-2 border-white overflow-hidden">
          <div className="aspect-[9/16] relative">
            <img
              src="https://images.unsplash.com/photo-1654719207981-26be39178c6e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwc3RyZWV0JTIwc2lkZXdhbGt8ZW58MXx8fHwxNzYxNjc3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Visualização da câmera"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 border-2 border-dashed border-yellow-400 m-2 rounded-lg pointer-events-none" />
            <Badge className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/90 text-white border-2 border-white px-3 py-1">
              📹 Câmera Ativa
            </Badge>
            
            {/* Center Focus Frame */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 border-4 border-yellow-400 rounded-lg" />
            </div>
          </div>
        </Card>

        {/* Detections Log - Always Visible */}
        <Card className="bg-neutral-900 border-3 border-white p-4">
          <h3 className="mb-3 flex items-center gap-2 text-white">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Detecções em Tempo Real
          </h3>
          <div className="space-y-2">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex items-start gap-2 p-2 bg-black border-2 border-neutral-700 rounded-lg"
              >
                <span className="text-yellow-400 flex-shrink-0 mt-0.5">
                  {event.time}
                </span>
                <p className="flex-1 text-white">{event.message}</p>
                {event.type === 'obstacle' && (
                  <Badge variant="outline" className="bg-red-600 text-white border-red-400 flex-shrink-0 px-1.5 py-0">
                    !
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Environment Description */}
        <Card className="bg-gradient-to-r from-purple-600 to-purple-700 border-4 border-purple-400 p-4">
          <div className="flex items-start gap-3">
            <Eye size={ICON_SIZES.md} className="text-white flex-shrink-0 mt-1" />
            <div className="flex-1 min-w-0">
              <h3 className="text-white mb-2">Descrição do Ambiente</h3>
              <p className="text-white opacity-90">
                {currentEnvironmentDescription}
              </p>
            </div>
          </div>
        </Card>

        {/* Nearby Places */}
        <Card className="bg-neutral-900 border-4 border-white p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2 text-white">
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
              size="sm"
              className="bg-yellow-500 hover:bg-yellow-400 border-3 border-yellow-300 text-black flex-shrink-0"
            >
              <Volume2 size={ICON_SIZES.sm} />
            </Button>
          </div>
          <div className="space-y-2">
            {nearbyPlaces
              .filter(p => p.direction !== 'atrás')
              .sort((a, b) => a.distanceMeters - b.distanceMeters)
              .map((place, index) => {
                const distanceText = `${Math.round(place.distanceMeters)}m ${place.direction}`;
                return (
                  <div key={index} className="flex items-center justify-between p-3 bg-neutral-800 border-2 border-neutral-600 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="text-white truncate mb-1">{place.name}</p>
                      <div className="flex gap-2 items-center flex-wrap">
                        <Badge className="bg-blue-600 text-white border-0 px-2 py-0.5 text-sm">
                          {place.type}
                        </Badge>
                        <span className="text-white opacity-70 text-sm">{distanceText}</span>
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
                      size="sm"
                      variant="outline"
                      className="bg-green-600 hover:bg-green-500 border-2 border-green-400 text-white flex-shrink-0 ml-2"
                    >
                      <Navigation size={ICON_SIZES.sm} />
                    </Button>
                  </div>
                );
              })}
          </div>
        </Card>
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
