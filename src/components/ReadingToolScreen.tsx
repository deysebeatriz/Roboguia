import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { ArrowLeft, Camera, Volume2, CheckCircle2, ScanLine, Upload, Power, Mic } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Switch } from './ui/switch';
import { AudioFeedback } from './AudioFeedback';

type ReadingTool = 'quick-text' | 'full-document' | 'money' | 'package';

type ReadingToolScreenProps = {
  tool: ReadingTool;
  onBack: () => void;
};

type DetectedItem = {
  id: string;
  text: string;
  confidence: number;
};

const toolConfig = {
  'quick-text': {
    name: 'Leitura Rápida',
    instruction: 'Aponte a câmera para o texto - a detecção é automática',
    tips: [
      'Mantenha o dispositivo estável',
      'Certifique-se de que há boa iluminação',
      'A leitura começa automaticamente quando texto é detectado',
    ],
    imageUrl: 'https://images.unsplash.com/photo-1660593089599-f8e50f5204b6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxib29rJTIwcGFnZXMlMjByZWFkaW5nfGVufDF8fHx8MTc2MTYxNDA1NHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'full-document': {
    name: 'Documento Inteiro',
    instruction: 'Alinhe o documento - a captura é automática',
    tips: [
      'Alinhe as bordas do documento com a moldura',
      'Evite sombras sobre o documento',
      'O reconhecimento acontece automaticamente',
    ],
    imageUrl: 'https://images.unsplash.com/photo-1759503497905-8b04db30ee80?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N1bWVudCUyMHBhcGVyJTIwdGV4dHxlbnwxfHx8fDE3NjE2Nzc5NDZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'money': {
    name: 'Identificar Dinheiro',
    instruction: 'Aponte para a nota - identificação automática',
    tips: [
      'Funciona melhor com notas esticadas',
      'Evite dobras e amassados',
      'Pode identificar múltiplas notas simultaneamente',
    ],
    imageUrl: 'https://images.unsplash.com/photo-1668086682634-726157bfdece?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb25leSUyMGJpbGxzJTIwY3VycmVuY3l8ZW58MXx8fHwxNzYxNjc3OTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'package': {
    name: 'Verificar Embalagem',
    instruction: 'Aponte para o rótulo - leitura automática',
    tips: [
      'Mantenha distância de 10-20cm do produto',
      'Gire o produto lentamente se necessário',
      'Ingredientes e validade são lidos automaticamente',
    ],
    imageUrl: 'https://images.unsplash.com/photo-1668775589938-58517ad578b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9kdWN0JTIwcGFja2FnaW5nJTIwbGFiZWx8ZW58MXx8fHwxNzYxNjc3OTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
};

const mockDetections = {
  'quick-text': [
    'Atenção: Piso molhado',
    'Saída de Emergência',
    'Horário: 9h às 18h',
    'Proibido Fumar',
  ],
  'full-document': [
    'Documento detectado - 3 parágrafos',
    'Título: Contrato de Serviços',
    'Data: 27/10/2025',
  ],
  'money': [
    'R$ 50,00',
    'R$ 100,00',
    'R$ 20,00',
  ],
  'package': [
    'Leite Integral - 1L',
    'Validade: 28/11/2025',
    'Suco de Laranja 100%',
    'Chocolate ao Leite 200g',
  ],
};

export function ReadingToolScreen({ tool, onBack }: ReadingToolScreenProps) {
  const [isScanning, setIsScanning] = useState(true);
  const [detectedItems, setDetectedItems] = useState<DetectedItem[]>([]);
  const [isCaptured, setIsCaptured] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [finalResult, setFinalResult] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [autoDetectionEnabled, setAutoDetectionEnabled] = useState(true);
  
  const config = toolConfig[tool];

  // Instruções ao entrar na tela
  useEffect(() => {
    setTimeout(() => {
      AudioFeedback.speak(`${config.name}. ${config.instruction}`);
    }, 500);
  }, []);

  // Simula detecção contínua em tempo real (como Google Lens)
  useEffect(() => {
    if (!isScanning || isCaptured || !autoDetectionEnabled) return;

    const detectionInterval = setInterval(() => {
      const availableDetections = mockDetections[tool];
      const randomDetection = availableDetections[Math.floor(Math.random() * availableDetections.length)];
      
      const newItem: DetectedItem = {
        id: Date.now().toString(),
        text: randomDetection,
        confidence: Math.random() * 0.3 + 0.7, // 70-100%
      };

      setDetectedItems(prev => {
        // Mantém apenas os últimos 3 itens
        const updated = [newItem, ...prev.slice(0, 2)];
        return updated;
      });

      // Feedback de áudio sutil para itens detectados
      if (Math.random() > 0.7) {
        const audio = new Audio('data:audio/wav;base64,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');
        audio.volume = 0.1;
        audio.play().catch(() => {});
      }
    }, 2000);

    return () => clearInterval(detectionInterval);
  }, [isScanning, isCaptured, tool, autoDetectionEnabled]);

  const handleCapture = () => {
    setIsCaptured(true);
    setIsScanning(false);
    
    toast.info('📸 Capturando e processando...', {
      duration: 1500,
    });

    setTimeout(() => {
      const mockResults = {
        'quick-text': 'Texto completo lido: "Atenção: Piso molhado. Cuidado ao caminhar. Horário de limpeza: 14h às 15h."',
        'full-document': 'Documento completo detectado com 147 palavras. Título: Contrato de Serviços. Data: 27/10/2025. Iniciando leitura...',
        'money': 'Nota de R$ 100,00 detectada. Série A2024. Estado: Nova. Autenticidade verificada.',
        'package': 'Produto: Leite Integral - 1 Litro. Marca: Integral. Validade: 28/11/2025. Ingredientes: Leite integral pasteurizado, estabilizante citrato de sódio. Informações nutricionais disponíveis.',
      };
      
      const detectedResult = mockResults[tool];
      setFinalResult(detectedResult);
      
      // Simula leitura em voz alta
      setIsReading(true);
      AudioFeedback.announceSuccess('Capturado com sucesso. Lendo em voz alta');
      AudioFeedback.speak(detectedResult);
      
      toast.success('✅ Capturado com sucesso', {
        description: 'Iniciando leitura em voz alta...',
        duration: 3000,
      });
      
      setTimeout(() => {
        setIsReading(false);
        toast.success('🔊 Leitura concluída');
      }, 5000);
    }, 1500);
  };

  const handleRescan = () => {
    setIsCaptured(false);
    setFinalResult(null);
    setIsReading(false);
    setDetectedItems([]);
    setIsScanning(true);
    setUploadedImage(null);
    AudioFeedback.announceAction('Detecção automática reativada. Aponte a câmera para detectar novamente');
    
    toast.info('🔍 Detecção automática reativada', {
      duration: 2000,
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setUploadedImage(result);
          setIsScanning(false);
          
          // Simula detecção imediata após upload
          toast.success('📷 Imagem carregada', {
            description: 'Processando imagem...',
            duration: 2000,
          });
          
          setTimeout(() => {
            const availableDetections = mockDetections[tool];
            const randomDetection = availableDetections[Math.floor(Math.random() * availableDetections.length)];
            
            const newItem: DetectedItem = {
              id: Date.now().toString(),
              text: randomDetection,
              confidence: Math.random() * 0.15 + 0.85, // 85-100%
            };
            
            setDetectedItems([newItem]);
          }, 1000);
        };
        reader.readAsDataURL(file);
      } else {
        toast.error('❌ Formato inválido', {
          description: 'Por favor, selecione uma imagem (JPG, PNG, etc.)',
          duration: 3000,
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 pb-32">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="bg-blue-600 border-0 text-white text-base px-4 py-2">
              Ferramenta de Leitura
            </Badge>
            <Button
              onClick={onBack}
              variant="ghost"
              className="gap-2 bg-transparent border-0 text-white hover:bg-white/30 hover:text-white px-6 py-6 text-lg"
            >
              <ArrowLeft size={24} />
              Voltar
            </Button>
          </div>
          <h1 className="text-3xl">{config.name}</h1>
        </div>

        {/* Auto Detection Toggle */}
        <div className="bg-neutral-900 border-4 border-white rounded-lg p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Power className={autoDetectionEnabled ? 'text-green-400' : 'text-neutral-500'} size={24} />
              <div>
                <h3 className="text-white text-lg">Detecção Automática</h3>
                <p className="text-sm text-neutral-400">
                  {autoDetectionEnabled ? 'Ativa - detectando continuamente' : 'Desativada - captura manual'}
                </p>
              </div>
            </div>
            <Switch
              checked={autoDetectionEnabled}
              onCheckedChange={(checked) => {
                setAutoDetectionEnabled(checked);
                if (!checked) {
                  setDetectedItems([]);
                }
                toast.info(checked ? '✅ Detecção automática ativada' : '⏸️ Detecção automática desativada', {
                  duration: 2000,
                });
              }}
              className="data-[state=checked]:bg-green-600"
            />
          </div>
        </div>

        {/* Camera View */}
        <Card className={`bg-neutral-900 border-4 overflow-hidden transition-all ${
          detectedItems.length > 0 && !isCaptured
            ? 'border-green-400 shadow-lg shadow-green-400/50'
            : 'border-white'
        }`}>
          <div className="aspect-[3/4] bg-neutral-900 relative">
            {uploadedImage ? (
              <img 
                src={uploadedImage} 
                alt="Imagem carregada" 
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={config.imageUrl}
                alt="Visualização da câmera"
                className="w-full h-full object-cover"
              />
            )}
            
            {/* Scanning Animation */}
            {isScanning && !isCaptured && !uploadedImage && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-green-400 to-transparent animate-pulse" 
                     style={{ animation: 'scan 2s linear infinite' }} />
              </div>
            )}
            
            {/* Status Text */}
            {!isCaptured && !uploadedImage && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20">
                <span className={`text-2xl transition-all drop-shadow-lg ${
                  detectedItems.length > 0 
                    ? 'text-green-400' 
                    : 'text-white'
                }`}>
                  {detectedItems.length > 0 ? 'Conteúdo Detectado!' : 'Procurando...'}
                </span>
              </div>
            )}

            {/* Captured State */}
            {isCaptured && finalResult && (
              <div className="absolute inset-0 bg-green-600/30 border-4 border-green-400 flex items-center justify-center">
                <CheckCircle2 className="w-20 h-20 text-green-400 animate-in zoom-in" />
              </div>
            )}
          </div>
        </Card>

        {/* Action Buttons */}
        {!isCaptured ? (
          <Button
            onClick={handleCapture}
            disabled={autoDetectionEnabled && detectedItems.length === 0}
            className={`w-full py-8 text-xl border-4 transition-all ${
              !autoDetectionEnabled || detectedItems.length > 0
                ? 'bg-green-600 hover:bg-green-500 border-green-400 text-white'
                : 'bg-neutral-800 border-neutral-700 text-neutral-500 cursor-not-allowed'
            }`}
          >
            <Camera className="mr-3" size={32} />
            {autoDetectionEnabled 
              ? (detectedItems.length > 0 ? 'Capturar e Ler' : 'Aguardando Detecção...') 
              : 'Capturar Manualmente'}
          </Button>
        ) : (
          <Button
            onClick={handleRescan}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-8 text-xl border-4 border-blue-400"
          >
            <ScanLine className="mr-3" size={32} />
            Escanear Novamente
          </Button>
        )}

        {/* Result */}
        {finalResult && (
          <Card className="bg-green-600 border-4 border-white p-6">
            <div className="flex items-start gap-4">
              {isReading && <Volume2 className="text-white animate-pulse flex-shrink-0 mt-1" size={32} />}
              {!isReading && <CheckCircle2 className="text-white flex-shrink-0 mt-1" size={32} />}
              <div className="flex-1">
                <h3 className="text-white mb-3 text-xl">
                  {isReading ? '🔊 Lendo em voz alta...' : '✅ Resultado Completo'}
                </h3>
                <p className="text-white text-lg leading-relaxed">{finalResult}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Tips */}
        <Card className="bg-neutral-900 border-4 border-white p-5">
          <h3 className="mb-4 text-white text-lg">💡 Como Funciona</h3>
          <ul className="space-y-3">
            <li className="flex gap-3 text-base">
              <span className="text-green-400 flex-shrink-0 text-xl">1</span>
              <span className="text-white">A detecção acontece automaticamente ao apontar a câmera</span>
            </li>
            <li className="flex gap-3 text-base">
              <span className="text-green-400 flex-shrink-0 text-xl">2</span>
              <span className="text-white">Quando algo é detectado, você verá caixas verdes na tela</span>
            </li>
            <li className="flex gap-3 text-base">
              <span className="text-green-400 flex-shrink-0 text-xl">3</span>
              <span className="text-white">Toque em "Capturar e Ler" para salvar e ouvir o resultado completo</span>
            </li>
          </ul>
        </Card>

        {/* Voice Instruction */}
        <div className="text-center text-base text-white bg-neutral-900 p-4 rounded-lg border-2 border-white">
          <p>Diga "Capturar", "Escanear novamente" ou "Voltar" a qualquer momento</p>
        </div>
      </div>

      {/* Fixed Action Buttons */}
      <div className="fixed bottom-5 right-8 flex flex-col gap-3">
        
        {/* Upload Button */}
        <label className="cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <div className="w-16 h-16 bg-purple-600 hover:bg-purple-500 text-white rounded-full flex items-center justify-center border-4 border-white shadow-2xl transition-colors">
            <Upload size={32} />
          </div>
        </label>

        {/* Microphone Button */}
        <button
          className="w-16 h-16 bg-blue-600 hover:bg-blue-500 text-white rounded-full flex items-center justify-center border-4 border-white shadow-2xl transition-colors"
          onClick={() => {
            toast.info('🎤 Comando de voz ativado', {
              description: 'Diga um comando...',
              duration: 2000,
            });
          }}
        >
          <Mic size={32} />
        </button>


        {uploadedImage && !isCaptured && (
          <button
            onClick={() => {
              setUploadedImage(null);
              setDetectedItems([]);
              setIsScanning(true);
              toast.info('🔄 Voltando para câmera ao vivo', {
                duration: 2000,
              });
            }}
            className="w-16 h-16 bg-orange-600 hover:bg-orange-500 text-white rounded-full flex items-center justify-center border-4 border-white shadow-2xl transition-colors"
          >
            <span className="text-xs">Limpar</span>
          </button>
        )}
      </div>
    </div>
  );
}
