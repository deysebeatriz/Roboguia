import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { ArrowLeft, Camera, Loader2, Sparkles, Mic, Upload } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { AudioFeedback } from './AudioFeedback';

type AIDescriptionScreenProps = {
  onBack: () => void;
};

type Question = {
  id: string;
  question: string;
  answer: string;
};

export function AIDescriptionScreen({ onBack }: AIDescriptionScreenProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState(false);
  const [description, setDescription] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isAskingQuestion, setIsAskingQuestion] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  // Instruções ao entrar na tela
  useEffect(() => {
    setTimeout(() => {
      AudioFeedback.speak('Toque no botão para capturar uma imagem e receber uma descrição detalhada. Você também poderá fazer perguntas sobre a imagem.');
    }, 500);
  }, []);

  const handleCapture = () => {
    setIsCapturing(true);
    AudioFeedback.announceAction('Capturando imagem');
    
    toast.info('📸 Capturando imagem...', {
      duration: 1500,
    });

    setTimeout(() => {
      setIsCapturing(false);
      setCapturedImage(true);
      setIsAnalyzing(true);
      AudioFeedback.announceAction('Inteligência artificial analisando a imagem. Aguarde');
      
      toast.info('🤖 IA analisando a imagem...', {
        duration: 3000,
      });

      setTimeout(() => {
        setIsAnalyzing(false);
        const mockDescription = 'Esta é uma imagem de uma sala de estar moderna. Há um sofá cinza de três lugares posicionado contra a parede, com almofadas decorativas em tons de azul e branco. À esquerda do sofá, uma janela grande permite a entrada de luz natural. À direita, há uma estante de madeira com livros e decorações. No centro da sala, uma mesa de centro de vidro com uma vela aromática. O piso é de madeira clara e as paredes são pintadas de branco.';
        setDescription(mockDescription);
        
        AudioFeedback.announceSuccess('Análise concluída. Iniciando leitura');
        AudioFeedback.speak(mockDescription);
        
        toast.success('✅ Análise concluída', {
          description: 'Iniciando leitura da descrição...',
          duration: 3000,
        });
      }, 3000);
    }, 1500);
  };

  const handleAskQuestion = () => {
    setIsAskingQuestion(true);
    AudioFeedback.announceAction('Escutando. Faça sua pergunta');
    
    toast.info('🎤 Escutando sua pergunta...', {
      duration: 2000,
    });

    setTimeout(() => {
      setIsAskingQuestion(false);
      
      // Simula perguntas e respostas
      const mockQuestions = [
        { question: 'Quantas pessoas estão no sofá?', answer: 'Não há pessoas visíveis no sofá nesta imagem.' },
        { question: 'Qual é a cor do sofá?', answer: 'O sofá é de cor cinza.' },
        { question: 'Tem algum animal na sala?', answer: 'Não, não há animais visíveis nesta imagem.' },
      ];
      
      const randomQuestion = mockQuestions[Math.floor(Math.random() * mockQuestions.length)];
      const newQuestion: Question = {
        id: Date.now().toString(),
        ...randomQuestion,
      };
      
      setQuestions(prev => [...prev, newQuestion]);
      
      AudioFeedback.speak(`Pergunta reconhecida: ${randomQuestion.question}. Resposta: ${randomQuestion.answer}`);
      
      toast.success('💬 Respondendo...', {
        description: randomQuestion.answer,
        duration: 5000,
      });
    }, 2000);
  };

  const handleRetake = () => {
    setCapturedImage(false);
    setDescription(null);
    setQuestions([]);
    setUploadedImage(null);
    AudioFeedback.announceAction('Pronto para nova captura. Aponte a câmera e toque no botão');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setUploadedImage(result);
          setCapturedImage(true);
          setIsAnalyzing(true);
          AudioFeedback.announceAction('Imagem carregada. Analisando');
          
          toast.info('📷 Imagem carregada', {
            description: 'IA analisando...',
            duration: 2000,
          });

          setTimeout(() => {
            setIsAnalyzing(false);
            const mockDescription = 'Esta é uma imagem de uma sala de estar moderna. Há um sofá cinza de três lugares posicionado contra a parede, com almofadas decorativas em tons de azul e branco. À esquerda do sofá, uma janela grande permite a entrada de luz natural. À direita, há uma estante de madeira com livros e decorações. No centro da sala, uma mesa de centro de vidro com uma vela aromática. O piso é de madeira clara e as paredes são pintadas de branco.';
            setDescription(mockDescription);
            
            AudioFeedback.announceSuccess('Análise concluída. Iniciando leitura');
            AudioFeedback.speak(mockDescription);
            
            toast.success('✅ Análise concluída', {
              description: 'Iniciando leitura da descrição...',
              duration: 3000,
            });
          }, 3000);
        };
        reader.readAsDataURL(file);
      } else {
        AudioFeedback.announceError('Formato inválido. Por favor, selecione uma imagem');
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
            <Badge variant="outline" className="bg-purple-600 border-0 text-white text-base px-4 py-2">
              Descrição com IA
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
          <h1 className="text-3xl">Descrever Imagem (IA)</h1>
        </div>

        {/* Instruction */}
        {!capturedImage && (
          <div className="bg-yellow-400 border-4 border-yellow-500 rounded-lg p-5">
            <p className="text-black text-lg">
              Toque para capturar uma imagem e receber uma descrição detalhada por IA. Você também poderá fazer perguntas sobre a imagem.
            </p>
          </div>
        )}

        {/* Camera/Image View */}
        <Card className="bg-neutral-900 border-4 border-white overflow-hidden">
          <div className="aspect-[3/4] bg-neutral-900 relative">
            {!capturedImage && !uploadedImage && (
              <img
                src="https://images.unsplash.com/photo-1724582586529-62622e50c0b3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsaXZpbmclMjByb29tJTIwaW50ZXJpb3J8ZW58MXx8fHwxNzYxNjAxNjg4fDA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Visualização da câmera"
                className="w-full h-full object-cover"
              />
            )}
            
            {capturedImage && !uploadedImage && (
              <>
                {/* Simulated captured image */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-600 to-slate-800" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Camera size={64} className="mx-auto mb-3" />
                    <p className="text-lg">Imagem Capturada</p>
                  </div>
                </div>
              </>
            )}

            {uploadedImage && (
              <img 
                src={uploadedImage} 
                alt="Imagem carregada" 
                className="w-full h-full object-cover"
              />
            )}

            {/* Analyzing Overlay */}
            {isAnalyzing && (
              <div className="absolute inset-0 bg-purple-600/80 flex items-center justify-center border-4 border-white">
                <div className="text-center">
                  <Sparkles className="w-16 h-16 animate-pulse mx-auto mb-4 text-white" />
                  <p className="text-white text-xl">IA Analisando...</p>
                </div>
              </div>
            )}

            {/* Capture Overlay */}
            {isCapturing && (
              <div className="absolute inset-0 bg-white animate-pulse" />
            )}
          </div>
        </Card>

        {/* Action Buttons */}
        {!capturedImage ? (
          <Button
            onClick={handleCapture}
            disabled={isCapturing}
            className="w-full bg-purple-600 hover:bg-purple-500 text-white py-8 text-xl border-4 border-purple-400"
          >
            <Camera className="mr-3" size={32} />
            {isCapturing ? 'Capturando...' : 'Capturar Imagem'}
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={handleAskQuestion}
              disabled={isAskingQuestion || isAnalyzing}
              className="bg-blue-600 hover:bg-blue-500 text-white py-8 text-lg border-4 border-blue-400"
            >
              <Mic className="mr-2" size={28} />
              {isAskingQuestion ? 'Ouvindo...' : 'Fazer Pergunta'}
            </Button>
            
            <Button
              onClick={handleRetake}
              disabled={isAnalyzing}
              variant="outline"
              className="bg-black border-4 border-white text-white hover:bg-white hover:text-black py-8 text-lg"
            >
              <Camera className="mr-2" size={28} />
              Nova Foto
            </Button>
          </div>
        )}

        {/* Description Result */}
        {description && (
          <Card className="bg-purple-600 border-4 border-white p-6">
            <div className="flex items-start gap-4">
              <Sparkles className="text-white flex-shrink-0 mt-1" size={32} />
              <div className="flex-1">
                <h3 className="text-white mb-3 text-xl">🤖 Descrição da IA</h3>
                <p className="text-white leading-relaxed text-lg">{description}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Questions & Answers */}
        {questions.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg text-white">💬 Perguntas e Respostas</h3>
            {questions.map((q) => (
              <Card key={q.id} className="bg-neutral-900 border-4 border-white p-5">
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <span className="text-blue-400 text-lg">P:</span>
                    <p className="text-white flex-1 text-base">{q.question}</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-green-400 text-lg">R:</span>
                    <p className="text-white flex-1 text-base">{q.answer}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Tips */}
        <Card className="bg-neutral-900 border-4 border-white p-5">
          <h3 className="mb-4 text-white text-lg">💡 Dicas</h3>
          <ul className="space-y-3">
            <li className="flex gap-3 text-base">
              <span className="text-purple-400 flex-shrink-0 text-xl">•</span>
              <span className="text-white">Capture imagens com boa iluminação para melhores resultados</span>
            </li>
            <li className="flex gap-3 text-base">
              <span className="text-purple-400 flex-shrink-0 text-xl">•</span>
              <span className="text-white">Você pode fazer múltiplas perguntas sobre a mesma imagem</span>
            </li>
            <li className="flex gap-3 text-base">
              <span className="text-purple-400 flex-shrink-0 text-xl">•</span>
              <span className="text-white">Use comandos de voz como "O que você vê?" ou "Descreva a cena"</span>
            </li>
          </ul>
        </Card>

        {/* Voice Instruction */}
        <div className="text-center text-base text-white bg-neutral-900 p-4 rounded-lg border-2 border-white">
          <p>Diga "Capturar", "Fazer pergunta" ou "Voltar" a qualquer momento</p>
        </div>
      </div>

      {/* Fixed Upload Button */}
      <div className="fixed bottom-5 right-8">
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
      </div>
    </div>
  );
}
