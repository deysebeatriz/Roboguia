import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Mic, AlertTriangle, ArrowUp, ArrowRight, ArrowLeft, MapPin, X, Volume2, List, Compass } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { ICON_SIZES } from './DesignSystem';

type Detection = {
  id: string;
  time: string;
  message: string;
  type: 'obstacle' | 'info';
};

type Alert = {
  id: string;
  message: string;
  type: 'danger' | 'warning' | 'info';
  timestamp: number;
};

type Destination = {
  name: string;
  address: string;
  distance: string;
};

type ActiveNavigationScreenProps = {
  destination?: Destination;
  onCancel?: () => void;
};

// Sequência de navegação realista
const navigationSteps = [
  { distance: 800, instruction: 'Siga em frente por 200 metros', direction: 'forward' as const, context: 'walking' },
  { distance: 600, instruction: 'Continue em frente', direction: 'forward' as const, context: 'walking' },
  { distance: 450, instruction: 'Vire à direita em 50 metros', direction: 'forward' as const, context: 'approaching_turn' },
  { distance: 400, instruction: 'Prepare-se para virar à direita', direction: 'forward' as const, context: 'before_turn' },
  { distance: 350, instruction: 'Vire à direita agora', direction: 'right' as const, context: 'turning' },
  { distance: 300, instruction: 'Continue em frente por 150 metros', direction: 'forward' as const, context: 'walking' },
  { distance: 150, instruction: 'Vire à esquerda em 30 metros', direction: 'forward' as const, context: 'approaching_turn' },
  { distance: 120, instruction: 'Prepare-se para virar à esquerda', direction: 'forward' as const, context: 'before_turn' },
  { distance: 100, instruction: 'Vire à esquerda agora', direction: 'left' as const, context: 'turning' },
  { distance: 50, instruction: 'Siga em frente', direction: 'forward' as const, context: 'walking' },
  { distance: 20, instruction: 'O destino está à sua frente', direction: 'forward' as const, context: 'arriving' },
  { distance: 0, instruction: 'Você chegou ao destino! 🎉', direction: 'forward' as const, context: 'arrived' },
];

// Eventos contextuais baseados na situação
const contextualEvents = {
  walking: [
    { message: 'Pessoa caminhando à esquerda', type: 'info' as const, alertType: 'info' as const, alert: 'Pessoa à esquerda', probability: 0.3 },
    { message: 'Poste detectado à direita', type: 'obstacle' as const, alertType: 'warning' as const, alert: 'Atenção! Poste à direita', probability: 0.2 },
    { message: 'Caminho livre', type: 'info' as const, alertType: null, alert: null, probability: 0.5 },
    { message: 'Banco no caminho', type: 'obstacle' as const, alertType: 'warning' as const, alert: 'Atenção! Banco à frente', probability: 0.15 },
    { message: 'Árvore à direita', type: 'info' as const, alertType: null, alert: null, probability: 0.3 },
  ],
  approaching_turn: [
    { message: 'Esquina detectada à frente', type: 'info' as const, alertType: 'info' as const, alert: 'Aproximando de uma esquina', probability: 0.8 },
    { message: 'Prepare para atravessar', type: 'info' as const, alertType: 'warning' as const, alert: 'Atenção! Atravessamento à frente', probability: 0.6 },
  ],
  before_turn: [
    { message: 'Meio-fio detectado', type: 'obstacle' as const, alertType: 'warning' as const, alert: 'Atenção! Meio-fio detectado', probability: 0.7 },
    { message: 'Faixa de pedestres à frente', type: 'info' as const, alertType: 'info' as const, alert: 'Faixa de pedestres detectada', probability: 0.5 },
  ],
  turning: [
    { message: 'Virando na esquina', type: 'info' as const, alertType: null, alert: null, probability: 0.4 },
    { message: 'Veículo parado próximo', type: 'obstacle' as const, alertType: 'warning' as const, alert: 'Atenção! Veículo próximo', probability: 0.3 },
  ],
  arriving: [
    { message: 'Entrada do local à frente', type: 'info' as const, alertType: 'info' as const, alert: 'Entrada detectada à frente', probability: 0.9 },
    { message: 'Você está próximo ao destino', type: 'info' as const, alertType: 'info' as const, alert: 'Muito próximo ao destino', probability: 1.0 },
  ],
};

export function ActiveNavigationScreen({ destination, onCancel }: ActiveNavigationScreenProps) {
  const [detections, setDetections] = useState<Detection[]>([
    { id: '1', time: '14:32', message: 'Pessoa caminhando à direita', type: 'info' },
    { id: '2', time: '14:31', message: 'Calçada livre à frente', type: 'info' },
  ]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [currentDirection, setCurrentDirection] = useState<string>('Siga em frente por 200 metros');
  const [arrowDirection, setArrowDirection] = useState<'forward' | 'left' | 'right'>('forward');
  const [distanceInMeters, setDistanceInMeters] = useState<number>(800);
  const [remainingDistance, setRemainingDistance] = useState<string>('800 m');
  const [estimatedTime, setEstimatedTime] = useState<string>('10 min');
  const [hasArrived, setHasArrived] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [audioInitialized, setAudioInitialized] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [progressPercentage, setProgressPercentage] = useState<number>(0);
  const [gpsStatus, setGpsStatus] = useState<'good' | 'fair' | 'weak'>('good');
  const lastInstructionRef = useRef<string>('');
  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const initialDistanceRef = useRef<number>(800);

  // Função para inicializar áudio (necessário para navegadores modernos)
  const initializeAudio = (showToast: boolean = true) => {
    if (!('speechSynthesis' in window)) {
      if (showToast) {
        toast.error('❌ Áudio não disponível', {
          description: 'Seu navegador não suporta síntese de voz',
          duration: 5000,
        });
      }
      return false;
    }
    
    try {
      // Inicializa com uma fala vazia
      const utterance = new SpeechSynthesisUtterance('');
      utterance.lang = 'pt-BR';
      window.speechSynthesis.speak(utterance);
      
      setAudioInitialized(true);
      
      if (showToast) {
        toast.success('✅ Áudio ativado', {
          description: 'Feedback sonoro de navegação habilitado',
          duration: 2000,
        });
      }
      
      return true;
    } catch (error) {
      console.error('Erro ao inicializar áudio:', error);
      return false;
    }
  };

  // Função para feedback sonoro
  const speak = (text: string, priority: 'high' | 'normal' = 'normal') => {
    if (!audioEnabled || !audioInitialized) return;
    
    if (!('speechSynthesis' in window)) {
      console.error('Speech Synthesis API não disponível');
      return;
    }
    
    // Cancela fala anterior se for prioridade alta
    if (priority === 'high' && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Eventos para rastrear estado da fala
    utterance.onstart = () => {
      setIsSpeaking(true);
      console.log('🔊 Falando:', text);
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
      console.log('✅ Fala concluída');
    };
    
    utterance.onerror = (event) => {
      setIsSpeaking(false);
      // Ignora erros comuns de cancelamento e interrupção (são esperados)
      if (event.error === 'canceled' || event.error === 'interrupted') {
        console.log('ℹ️ Síntese de voz interrompida (normal)');
      } else {
        console.error('❌ Erro na síntese de voz:', event.error || 'Erro desconhecido');
      }
    };
    
    speechSynthRef.current = utterance;
    
    try {
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Erro ao falar:', error);
      setIsSpeaking(false);
    }
  };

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
    
    // Feedback sonoro com prioridade baseada no tipo
    const priority = type === 'danger' ? 'high' : 'normal';
    speak(message, priority);
    
    // Vibração tátil
    if ('vibrate' in navigator) {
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

  // Função para formatar distância
  const formatDistance = (meters: number): string => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  };

  // Função para calcular tempo estimado (assumindo velocidade de caminhada ~5 km/h)
  const calculateTime = (meters: number): string => {
    const minutes = Math.round(meters / 83); // 5 km/h ≈ 83 m/min
    if (minutes < 1) return '< 1 min';
    if (minutes === 1) return '1 min';
    return `${minutes} min`;
  };

  // Função para obter a instrução atual baseada na distância
  const getCurrentStep = (meters: number) => {
    for (let i = navigationSteps.length - 1; i >= 0; i--) {
      if (meters <= navigationSteps[i].distance) {
        return navigationSteps[i];
      }
    }
    return navigationSteps[0];
  };

  useEffect(() => {
    // Simula detecções em tempo real com alertas contextuais dinâmicos
    const detectionInterval = setInterval(() => {
      const currentStep = getCurrentStep(distanceInMeters);
      const context = currentStep.context || 'walking';
      const relevantEvents = contextualEvents[context as keyof typeof contextualEvents] || contextualEvents.walking;
      
      // Filtra eventos baseado na probabilidade
      const possibleEvents = relevantEvents.filter(event => Math.random() < event.probability);
      
      if (possibleEvents.length > 0) {
        const randomEvent = possibleEvents[Math.floor(Math.random() * possibleEvents.length)];
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        // Adiciona detecção ao log
        setDetections(prev => [
          { id: Date.now().toString(), time, message: randomEvent.message, type: randomEvent.type },
          ...prev.slice(0, 4)
        ]);
        
        // Adiciona alerta dinâmico se necessário
        if (randomEvent.alert && randomEvent.alertType) {
          addAlert(randomEvent.alert, randomEvent.alertType);
        }
      }
    }, Math.random() * 3000 + 2000); // Intervalo variável entre 2-5 segundos

    return () => {
      clearInterval(detectionInterval);
    };
  }, [audioEnabled, distanceInMeters]);

  useEffect(() => {
    // Simula progresso da navegação com velocidade variável
    if (!destination) return;

    const progressInterval = setInterval(() => {
      setDistanceInMeters(prev => {
        // Velocidade variável simulando caminhada real (mais rápido: 8-10m, mais lento: 5-7m)
        const walkingSpeed = Math.random() > 0.3 ? 8 + Math.random() * 2 : 5 + Math.random() * 2;
        const newDistance = Math.max(0, prev - walkingSpeed);
        
        // Calcula progresso percentual
        const progress = ((initialDistanceRef.current - newDistance) / initialDistanceRef.current) * 100;
        setProgressPercentage(Math.min(100, Math.max(0, progress)));
        
        // Atualiza distância formatada
        setRemainingDistance(formatDistance(newDistance));
        
        // Atualiza tempo estimado
        setEstimatedTime(calculateTime(newDistance));
        
        // Obtém a instrução atual
        const currentStep = getCurrentStep(newDistance);
        const newInstruction = currentStep.instruction;
        
        // Anuncia nova instrução se mudou
        if (newInstruction !== lastInstructionRef.current) {
          setCurrentDirection(newInstruction);
          setArrowDirection(currentStep.direction);
          
          // Feedback sonoro da nova instrução
          speak(newInstruction, 'normal');
          
          // Vibração para mudança de direção
          if ('vibrate' in navigator && currentStep.direction !== 'forward') {
            navigator.vibrate([100, 50, 100]);
          }
          
          // Eventos especiais em momentos de virada
          if (currentStep.context === 'turning') {
            setTimeout(() => {
              addAlert('Executando curva', 'info', 3000);
            }, 500);
          }
          
          // Alerta de proximidade ao destino
          if (newDistance <= 30 && newDistance > 0 && prev > 30) {
            setTimeout(() => {
              addAlert('Você está muito próximo do seu destino', 'info', 4000);
            }, 1000);
          }
          
          lastInstructionRef.current = newInstruction;
        }
        
        // Verifica se chegou ao destino
        if (newDistance === 0 && !hasArrived) {
          setHasArrived(true);
          addAlert('Parabéns! Você chegou ao destino!', 'info', 8000);
          
          // Vibração de celebração
          if ('vibrate' in navigator) {
            navigator.vibrate([200, 100, 200, 100, 400]);
          }
        }
        
        return newDistance;
      });
    }, 3000); // Atualiza a cada 3 segundos para navegação mais dinâmica

    return () => clearInterval(progressInterval);
  }, [destination, hasArrived, audioEnabled]);
  
  // Simula variações no sinal GPS
  useEffect(() => {
    const gpsInterval = setInterval(() => {
      const random = Math.random();
      if (random < 0.7) {
        setGpsStatus('good');
      } else if (random < 0.95) {
        setGpsStatus('fair');
      } else {
        setGpsStatus('weak');
        addAlert('Sinal GPS fraco. Recalculando rota...', 'warning', 3000);
      }
    }, 15000); // Verifica a cada 15 segundos

    return () => clearInterval(gpsInterval);
  }, [audioEnabled]);
  
  // Simula eventos de travessia de rua
  useEffect(() => {
    if (!destination || hasArrived) return;
    
    const crossingInterval = setInterval(() => {
      const currentStep = getCurrentStep(distanceInMeters);
      
      // Maior probabilidade de travessia em momentos de virada
      if (currentStep.context === 'before_turn' || currentStep.context === 'turning') {
        if (Math.random() < 0.4) {
          const crossingEvents = [
            { message: 'Aguarde semáforo para pedestres', type: 'warning' as const, duration: 6000 },
            { message: 'Semáforo verde. Atravesse agora', type: 'info' as const, duration: 4000 },
            { message: 'Atenção ao tráfego ao atravessar', type: 'warning' as const, duration: 5000 },
          ];
          
          const event = crossingEvents[Math.floor(Math.random() * crossingEvents.length)];
          addAlert(event.message, event.type, event.duration);
        }
      }
    }, 20000); // Verifica a cada 20 segundos
    
    return () => clearInterval(crossingInterval);
  }, [destination, hasArrived, distanceInMeters, audioEnabled]);
  
  // Inicializa áudio automaticamente e anuncia início da navegação
  useEffect(() => {
    if (destination && audioEnabled && !audioInitialized) {
      // Tenta inicializar o áudio automaticamente
      setTimeout(() => {
        const success = initializeAudio();
        if (success) {
          // Aguarda um pouco para garantir que o áudio foi inicializado
          setTimeout(() => {
            speak(`Navegação iniciada para ${destination.name}. ${currentDirection}`, 'normal');
          }, 800);
        } else {
          // Se falhar, mostra um toast discreto
          toast.info('🔊 Toque em qualquer botão para ativar o áudio', {
            description: 'O navegador requer interação para habilitar o áudio',
            duration: 4000,
          });
        }
      }, 500);
    } else if (destination && audioEnabled && audioInitialized) {
      setTimeout(() => {
        speak(`Navegação iniciada para ${destination.name}. ${currentDirection}`, 'normal');
      }, 1000);
    }
  }, [destination]);

  // Cleanup ao desmontar o componente (quando navegação é cancelada)
  useEffect(() => {
    return () => {
      // Cancela qualquer fala ativa
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      // Limpa todos os alertas
      setAlerts([]);
    };
  }, []);

  // Componente da seta baseado na direção
  const DirectionArrow = () => {
    switch (arrowDirection) {
      case 'right':
        return <ArrowRight size={80} className="text-white" />;
      case 'left':
        return <ArrowLeft size={80} className="text-white" />;
      default:
        return <ArrowUp size={80} className="text-white" />;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 pb-6">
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
            <h1 className="text-3xl">{destination ? 'Navegando' : 'Navegação'}</h1>
            {isSpeaking && (
              <Badge className="bg-green-600 text-white border-0 animate-pulse">
                🔊
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge className={`
              ${gpsStatus === 'good' ? 'bg-green-500' : ''}
              ${gpsStatus === 'fair' ? 'bg-yellow-500' : ''}
              ${gpsStatus === 'weak' ? 'bg-red-500' : ''}
              text-white border-0 px-2 py-0.5
            `} title={`Sinal GPS: ${gpsStatus === 'good' ? 'Bom' : gpsStatus === 'fair' ? 'Regular' : 'Fraco'}`}>
              {gpsStatus === 'good' ? '●●●' : gpsStatus === 'fair' ? '●●○' : '●○○'}
            </Badge>
            <Button
              onClick={() => {
                const newState = !audioEnabled;
                setAudioEnabled(newState);
                if (newState && !audioInitialized) {
                  initializeAudio(true);
                }
              }}
              variant="outline"
              size="sm"
              className={`${audioEnabled ? 'bg-blue-600 border-blue-400' : 'bg-neutral-700 border-neutral-500'} hover:bg-blue-500 border-2 text-white`}
              title={audioEnabled ? 'Desativar áudio' : 'Ativar áudio'}
            >
              <Volume2 size={ICON_SIZES.sm} />
            </Button>
            {destination && onCancel && (
              <Button
                onClick={() => {
                  // Para qualquer síntese de voz ativa
                  if (window.speechSynthesis.speaking) {
                    window.speechSynthesis.cancel();
                  }
                  
                  // Fala sobre cancelamento
                  setTimeout(() => {
                    speak('Navegação cancelada', 'high');
                  }, 100);
                  
                  toast.info('❌ Navegação interrompida', {
                    description: 'Retornando ao menu de locais',
                    duration: 2000,
                  });
                  
                  if ('vibrate' in navigator) {
                    navigator.vibrate([100, 50, 100]);
                  }
                  
                  setTimeout(() => {
                    onCancel();
                  }, 1000);
                }}
                variant="outline"
                size="sm"
                className="bg-red-600 hover:bg-red-500 border-2 border-red-400 text-white"
              >
                <X size={ICON_SIZES.sm} />
              </Button>
            )}
          </div>
        </div>

        {/* Main Navigation Content */}
        {destination && (
          <Tabs defaultValue="navigation" className="w-full">
            <TabsList className="w-full bg-neutral-900 border-2 border-white p-1">
              <TabsTrigger 
                value="navigation" 
                className="flex-1 data-[state=active]:bg-blue-600 data-[state=active]:text-white text-white border-2 border-transparent data-[state=active]:border-blue-400"
              >
                <Compass size={ICON_SIZES.sm} className="mr-1" />
                Navegação
              </TabsTrigger>
              <TabsTrigger 
                value="detections" 
                className="flex-1 data-[state=active]:bg-blue-600 data-[state=active]:text-white text-white border-2 border-transparent data-[state=active]:border-blue-400"
              >
                <List size={ICON_SIZES.sm} className="mr-1" />
                Detecções
              </TabsTrigger>
            </TabsList>

            {/* Tab: Navigation */}
            <TabsContent value="navigation" className="space-y-4 mt-4">
              {/* Destination Card - Compact */}
              <Card className={`${hasArrived ? 'bg-gradient-to-br from-green-600 to-green-700 border-3 border-green-300' : 'bg-neutral-900 border-3 border-white'} p-4 transition-all duration-500`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 ${hasArrived ? 'bg-green-400' : 'bg-blue-600'} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <MapPin size={ICON_SIZES.sm} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-white truncate mb-1">{destination.name}</h2>
                    <p className="text-white opacity-70 truncate mb-2">{destination.address}</p>
                    <div className="flex gap-2">
                      <Badge className="bg-yellow-400 text-black border-0 px-2 py-0.5">
                        📍 {remainingDistance}
                      </Badge>
                      <Badge className="bg-blue-400 text-black border-0 px-2 py-0.5">
                        ⏱️ {estimatedTime}
                      </Badge>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Camera View - Compact */}
              <Card className="bg-neutral-900 border-2 border-white overflow-hidden">
                <div className="aspect-video relative">
                  <img
                    src="https://images.unsplash.com/photo-1654719207981-26be39178c6e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwc3RyZWV0JTIwc2lkZXdhbGt8ZW58MXx8fHwxNzYxNjc3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080"
                    alt="Visualização da câmera"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 border-2 border-dashed border-yellow-400 m-3 rounded-lg pointer-events-none" />
                  <Badge className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/90 text-white border-2 border-white px-3 py-1">
                    📹 Câmera Ativa
                  </Badge>
                </div>
              </Card>

              {/* Direction Card - Modern & Compact */}
              <Card className={`${hasArrived ? 'bg-gradient-to-r from-green-600 to-green-700 border-2 border-green-400' : 'bg-gradient-to-r from-blue-600 to-blue-700 border-2 border-blue-400'} p-4 transition-all duration-500`}>
                <div className="flex items-center gap-3">
                  <div className={`w-16 h-16 ${hasArrived ? 'bg-green-500' : 'bg-blue-500'} rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg transition-all duration-500`}>
                    {hasArrived ? (
                      <span className="text-3xl">🎉</span>
                    ) : (
                      <DirectionArrow />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white">{currentDirection}</p>
                  </div>
                  <Button
                    onClick={() => {
                      if (!audioInitialized) {
                        const success = initializeAudio(true);
                        if (success) {
                          setTimeout(() => speak(currentDirection, 'high'), 300);
                        }
                      } else {
                        speak(currentDirection, 'high');
                      }
                      if ('vibrate' in navigator) {
                        navigator.vibrate(50);
                      }
                    }}
                    size="sm"
                    className="bg-yellow-500 hover:bg-yellow-400 border-2 border-yellow-300 text-black flex-shrink-0 shadow-lg"
                  >
                    <Volume2 size={ICON_SIZES.xs} />
                  </Button>
                </div>
              </Card>


            </TabsContent>

            {/* Tab: Detections */}
            <TabsContent value="detections" className="space-y-3 mt-4">
              <Card className="bg-neutral-900 border-3 border-white p-4">
                <h3 className="mb-3 flex items-center gap-2 text-white">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  Detecções em Tempo Real  
                </h3>
                <div className="space-y-2">
                  {detections.map((detection) => (
                    <div
                      key={detection.id}
                      className="flex items-start gap-2 p-2 bg-black border-2 border-neutral-700 rounded-lg"
                    >
                      <span className="text-yellow-400 flex-shrink-0 mt-0.5">
                        {detection.time}
                      </span>
                      <p className="flex-1 text-white">{detection.message}</p>
                      {detection.type === 'obstacle' && (
                        <Badge variant="outline" className="bg-red-600 text-white border-red-400 flex-shrink-0 px-1.5 py-0">
                          !
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </Card>

              {/* Audio Status */}
              {audioInitialized && audioEnabled ? (
                <Card className={`${isSpeaking ? 'bg-green-900 border-green-400' : 'bg-blue-900 border-blue-400'} border-2 p-3 transition-all duration-300`}>
                  <div className="flex items-center gap-2">
                    <Volume2 size={ICON_SIZES.sm} className={`${isSpeaking ? 'text-green-400 animate-pulse' : 'text-yellow-400'}`} />
                    <p className={`${isSpeaking ? 'text-green-400' : 'text-yellow-400'}`}>
                      {isSpeaking ? 'Falando agora...' : 'Áudio ativo'}
                    </p>
                  </div>
                </Card>
              ) : (
                <Card className="bg-red-900 border-2 border-red-400 p-3">
                  <div className="flex items-center gap-2">
                    <Volume2 size={ICON_SIZES.sm} className="text-red-400" />
                    <p className="text-red-400">Áudio não inicializado</p>
                  </div>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
