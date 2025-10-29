import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Mic, AlertTriangle, ArrowUp, ArrowRight, ArrowLeft, MapPin, X, Volume2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { ICON_SIZES } from './DesignSystem';
import { AudioFeedback } from './AudioFeedback';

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

// Sequência de navegação realista e dinâmica com pontos de referência
const navigationSteps = [
  { distance: 800, instruction: 'Siga em frente por 200 metros pela Rua das Flores', direction: 'forward' as const, context: 'walking' },
  { distance: 700, instruction: 'Você está no caminho certo. Continue em frente', direction: 'forward' as const, context: 'walking' },
  { distance: 620, instruction: 'Mantenha-se na calçada à direita', direction: 'forward' as const, context: 'walking' },
  { distance: 550, instruction: 'Continue em frente. Você passará por uma padaria à esquerda', direction: 'forward' as const, context: 'walking' },
  { distance: 480, instruction: 'Em 80 metros, vire à direita na Avenida Central', direction: 'forward' as const, context: 'approaching_turn' },
  { distance: 420, instruction: 'Vire à direita em 50 metros. Você verá uma farmácia na esquina', direction: 'forward' as const, context: 'approaching_turn' },
  { distance: 400, instruction: 'Prepare-se para virar à direita na próxima esquina', direction: 'forward' as const, context: 'before_turn' },
  { distance: 370, instruction: 'A farmácia está à sua frente. Vire à direita após ela', direction: 'forward' as const, context: 'before_turn' },
  { distance: 350, instruction: 'Vire à direita agora', direction: 'right' as const, context: 'turning' },
  { distance: 330, instruction: 'Muito bem! Agora siga pela Avenida Central', direction: 'forward' as const, context: 'walking' },
  { distance: 280, instruction: 'Continue em frente por 130 metros', direction: 'forward' as const, context: 'walking' },
  { distance: 220, instruction: 'Você está indo muito bem. Mantenha o curso', direction: 'forward' as const, context: 'walking' },
  { distance: 180, instruction: 'Em 80 metros, vire à esquerda na Rua do Comércio', direction: 'forward' as const, context: 'approaching_turn' },
  { distance: 140, instruction: 'Há uma praça à sua direita. Continue em frente', direction: 'forward' as const, context: 'walking' },
  { distance: 120, instruction: 'Vire à esquerda em 30 metros', direction: 'forward' as const, context: 'approaching_turn' },
  { distance: 110, instruction: 'Prepare-se para virar à esquerda. Há um banco na esquina', direction: 'forward' as const, context: 'before_turn' },
  { distance: 100, instruction: 'Vire à esquerda agora na Rua do Comércio', direction: 'left' as const, context: 'turning' },
  { distance: 80, instruction: 'Ótimo! Continue em frente por mais 80 metros', direction: 'forward' as const, context: 'walking' },
  { distance: 60, instruction: 'Você está próximo. Siga em frente', direction: 'forward' as const, context: 'walking' },
  { distance: 40, instruction: 'O destino está à sua frente em 40 metros', direction: 'forward' as const, context: 'arriving' },
  { distance: 25, instruction: 'Faltam apenas 25 metros. O estabelecimento está do lado direito', direction: 'forward' as const, context: 'arriving' },
  { distance: 10, instruction: 'Você está chegando! 10 metros restantes', direction: 'forward' as const, context: 'arriving' },
  { distance: 5, instruction: 'A entrada está bem à sua frente', direction: 'forward' as const, context: 'arriving' },
  { distance: 0, instruction: 'Você chegou ao destino! Parabéns! 🎉', direction: 'forward' as const, context: 'arrived' },
];

// Eventos contextuais baseados na situação - Mais variados e dinâmicos
const contextualEvents = {
  walking: [
    { message: 'Pessoa caminhando à esquerda', type: 'info' as const, alertType: 'info' as const, alert: 'Pessoa à esquerda', probability: 0.3 },
    { message: 'Poste detectado à direita', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Poste à direita - Desvie!', probability: 0.25 },
    { message: 'Caminho livre', type: 'info' as const, alertType: null, alert: null, probability: 0.4 },
    { message: 'Banco no caminho', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Banco no caminho - Desvie!', probability: 0.2 },
    { message: 'Árvore à direita', type: 'info' as const, alertType: null, alert: null, probability: 0.3 },
    { message: 'Ciclista passando à esquerda', type: 'info' as const, alertType: 'warning' as const, alert: 'Atenção! Ciclista à esquerda', probability: 0.25 },
    { message: 'Lixeira detectada à direita', type: 'obstacle' as const, alertType: 'warning' as const, alert: 'Cuidado! Lixeira à direita', probability: 0.2 },
    { message: 'Cachorro com dono à direita', type: 'info' as const, alertType: 'info' as const, alert: 'Cachorro à direita', probability: 0.2 },
    { message: 'Placa de sinalização à frente', type: 'info' as const, alertType: null, alert: null, probability: 0.25 },
    { message: 'Banca de jornal à esquerda', type: 'info' as const, alertType: null, alert: null, probability: 0.15 },
    { message: 'Buraco na calçada à frente', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Buraco à frente - Pare!', probability: 0.15 },
    { message: 'Obstáculo baixo detectado', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Obstáculo baixo - Cuidado!', probability: 0.18 },
    { message: 'Desnível na calçada', type: 'obstacle' as const, alertType: 'warning' as const, alert: 'Atenção! Desnível no chão', probability: 0.22 },
    { message: 'Galho de árvore baixo', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Galho baixo à frente - Abaixe!', probability: 0.12 },
  ],
  approaching_turn: [
    { message: 'Esquina detectada à frente', type: 'info' as const, alertType: 'info' as const, alert: 'Aproximando de uma esquina', probability: 0.8 },
    { message: 'Prepare para atravessar', type: 'info' as const, alertType: 'warning' as const, alert: 'Atenção! Atravessamento à frente', probability: 0.6 },
    { message: 'Semáforo de pedestres à frente', type: 'info' as const, alertType: 'info' as const, alert: 'Semáforo detectado', probability: 0.5 },
    { message: 'Rebaixamento de calçada detectado', type: 'info' as const, alertType: 'info' as const, alert: 'Acesso para travessia à frente', probability: 0.4 },
    { message: 'Orelhão na esquina', type: 'obstacle' as const, alertType: 'warning' as const, alert: 'Cuidado! Orelhão à direita', probability: 0.2 },
  ],
  before_turn: [
    { message: 'Meio-fio detectado', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Meio-fio à frente - Pare!', probability: 0.7 },
    { message: 'Faixa de pedestres à frente', type: 'info' as const, alertType: 'info' as const, alert: 'Faixa de pedestres detectada', probability: 0.5 },
    { message: 'Esquina com rampa de acesso', type: 'info' as const, alertType: 'info' as const, alert: 'Rampa de acesso disponível', probability: 0.4 },
    { message: 'Estabelecimento comercial na esquina', type: 'info' as const, alertType: null, alert: null, probability: 0.6 },
    { message: 'Placa de obras na calçada', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Placa de obras - Desvie!', probability: 0.25 },
  ],
  turning: [
    { message: 'Virando na esquina', type: 'info' as const, alertType: null, alert: null, probability: 0.4 },
    { message: 'Veículo parado próximo', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Veículo próximo - Cuidado!', probability: 0.35 },
    { message: 'Motocicleta à direita', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Motocicleta à direita!', probability: 0.3 },
    { message: 'Bueiro na calçada', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Bueiro aberto - Desvie!', probability: 0.25 },
    { message: 'Entulho na calçada', type: 'obstacle' as const, alertType: 'danger' as const, alert: 'PERIGO! Entulho no caminho!', probability: 0.2 },
  ],
  arriving: [
    { message: 'Entrada do local à frente', type: 'info' as const, alertType: 'info' as const, alert: 'Entrada detectada à frente', probability: 0.9 },
    { message: 'Você está próximo ao destino', type: 'info' as const, alertType: 'info' as const, alert: 'Muito próximo ao destino', probability: 1.0 },
    { message: 'Placa do estabelecimento visível', type: 'info' as const, alertType: 'info' as const, alert: 'Identificação do local detectada', probability: 0.7 },
    { message: 'Porta de entrada à direita', type: 'info' as const, alertType: 'info' as const, alert: 'Porta de acesso à direita', probability: 0.8 },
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
  const [progressPercentage, setProgressPercentage] = useState<number>(0);
  const [gpsStatus, setGpsStatus] = useState<'good' | 'fair' | 'weak'>('good');
  const lastInstructionRef = useRef<string>('');
  const initialDistanceRef = useRef<number>(800);

  // Função para feedback sonoro usando AudioFeedback centralizado
  const speak = (text: string, interrupt: boolean = false) => {
    if (!audioEnabled) return;
    AudioFeedback.speak(text, { interrupt });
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
    
    // Feedback sonoro com interrupção baseada no tipo
    const interrupt = type === 'danger';
    speak(message, interrupt);
    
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
        
        // Anuncia a detecção por áudio (sem interromper instruções principais)
        speak(randomEvent.message, false);
        
        // Adiciona alerta dinâmico se necessário
        if (randomEvent.alert && randomEvent.alertType) {
          addAlert(randomEvent.alert, randomEvent.alertType);
        }
      }
    }, Math.random() * 1000 + 1000); // Intervalo variável entre 1-2 segundos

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
          
          // Feedback sonoro da nova instrução (sem interromper)
          speak(newInstruction, false);
          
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
    }, 1000); // Atualiza a cada 1 segundo para instruções mais frequentes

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
  
  // Simula eventos de travessia de rua e eventos contextuais extras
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
            { message: 'Som do sinal sonoro de pedestres detectado', type: 'info' as const, duration: 4000 },
            { message: 'Aguarde alguns segundos. Tráfego intenso', type: 'warning' as const, duration: 5000 },
          ];
          
          const event = crossingEvents[Math.floor(Math.random() * crossingEvents.length)];
          addAlert(event.message, event.type, event.duration);
        }
      }
      
      // Eventos gerais de confirmação durante caminhada
      if (currentStep.context === 'walking' && Math.random() < 0.2) {
        const confirmationEvents = [
          { message: 'Você está no caminho correto', type: 'info' as const, duration: 3000 },
          { message: 'Rota segura. Continue assim', type: 'info' as const, duration: 3000 },
          { message: 'GPS estável. Navegação precisa', type: 'info' as const, duration: 3000 },
        ];
        
        const event = confirmationEvents[Math.floor(Math.random() * confirmationEvents.length)];
        addAlert(event.message, event.type, event.duration);
      }
    }, 18000); // Verifica a cada 18 segundos
    
    return () => clearInterval(crossingInterval);
  }, [destination, hasArrived, distanceInMeters, audioEnabled]);
  
  // Anuncia início da navegação
  useEffect(() => {
    if (destination && audioEnabled) {
      setTimeout(() => {
        speak(`Navegação iniciada para ${destination.name}. ${currentDirection}`, false);
      }, 1000);
    }
  }, [destination]);

  // Cleanup ao desmontar o componente (quando navegação é cancelada)
  useEffect(() => {
    return () => {
      // Cancela qualquer fala ativa
      AudioFeedback.stop();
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
                AudioFeedback.setEnabled(newState);
                
                if (newState) {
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
            {destination && onCancel && (
              <Button
                onClick={() => {
                  // Para qualquer síntese de voz ativa
                  AudioFeedback.stop();
                  
                  // Fala sobre cancelamento
                  setTimeout(() => {
                    speak('Navegação cancelada', true);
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
          <div className="space-y-4">
            {/* Destination Card - Compact */}
            <Card className={`${hasArrived ? 'bg-gradient-to-br from-green-600 to-green-700 border-4 border-green-300' : 'bg-neutral-900 border-4 border-white'} p-4 transition-all duration-500`}>
              <div className="flex gap-3">
                {/* Icon */}
                <div className={`w-12 h-12 rounded-lg ${hasArrived ? 'bg-gradient-to-br from-green-500 to-green-700' : 'bg-gradient-to-br from-teal-500 to-teal-700'} flex items-center justify-center flex-shrink-0`}>
                  <MapPin size={24} className="text-white" />
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-white mb-1">{destination.name}</h3>
                  <p className="text-neutral-400 text-sm mb-2">{destination.address}</p>
                </div>
                
                {/* Badges */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <Badge variant="outline" className="bg-yellow-400 border-0 text-black text-xs px-2 py-0.5">
                    {remainingDistance}
                  </Badge>
                  <Badge variant="outline" className="bg-blue-400 border-0 text-black text-xs px-2 py-0.5">
                    ⏱️ {estimatedTime}
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Camera View with Direction Overlay */}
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
                
                {/* Direction Card - Inside Camera */}
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  <Card className={`${hasArrived ? 'bg-gradient-to-r from-green-600 to-green-700 border-2 border-green-400' : 'bg-gradient-to-r from-blue-600 to-blue-700 border-2 border-blue-400'} p-3 transition-all duration-500`}>
                    <div className="flex items-center gap-2">
                      <div className={`w-14 h-14 ${hasArrived ? 'bg-green-500' : 'bg-blue-500'} rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg transition-all duration-500`}>
                        {hasArrived ? (
                          <span className="text-3xl">🎉</span>
                        ) : (
                          <DirectionArrow />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white">{currentDirection}</p>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </Card>

            {/* Detections Log */}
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
          </div>
        )}
      </div>
    </div>
  );
}
