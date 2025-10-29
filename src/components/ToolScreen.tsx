import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowLeft, Camera, Lightbulb, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type Tool = {
  id: string;
  name: string;
  category: 'camera' | 'location';
};

type ToolScreenProps = {
  tool: Tool;
  onBack: () => void;
};

export function ToolScreen({ tool, onBack }: ToolScreenProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleCapture = () => {
    setIsProcessing(true);
    setResult(null);
    
    // Simula processamento
    setTimeout(() => {
      setIsProcessing(false);
      
      // Resultados simulados baseados na ferramenta
      const mockResults: Record<string, string> = {
        'quick-text': 'Texto detectado: "Bem-vindo ao nosso estabelecimento. Horário de funcionamento: 9h às 18h."',
        'full-document': 'Documento completo lido. 3 parágrafos detectados. Iniciando leitura em voz alta...',
        'explore-env': 'Ambiente detectado: Sala de estar. À frente: sofá cinza. À esquerda: janela. À direita: mesa de centro.',
        'money': 'Nota de R$ 50,00 detectada.',
        'package': 'Embalagem detectada: Leite integral, 1 litro. Validade: 15/11/2025.',
        'describe-image': 'Imagem contém: duas pessoas sorrindo em um parque com árvores ao fundo, dia ensolarado.',
        'colors': 'Cores detectadas: Azul marinho (predominante), branco (detalhes), cinza claro (fundo).',
        'where-am-i': 'Você está na Rua Augusta, 123 - Consolação, São Paulo - SP. Próximo à estação de metrô Consolação.',
        'search-object': 'Procurando farmácia... Encontrada: Drogaria São Paulo a 150 metros à sua esquerda.',
        'saved-places': 'Você tem 5 locais salvos. "Casa" está a 2,3 km de distância.',
        'create-route': 'Rota criada com 3 waypoints. Distância total: 1,8 km. Tempo estimado: 22 minutos.',
        'virtual-explore': 'Modo de exploração virtual ativado. Você pode navegar virtualmente pela Av. Paulista.',
        'share-location': 'Localização compartilhada com sucesso. Link copiado para área de transferência.',
      };
      
      setResult(mockResults[tool.id] || 'Processamento concluído com sucesso.');
    }, 2000);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setUploadedImage(result);
          
          toast.success('📷 Imagem carregada', {
            description: 'Imagem pronta para análise',
            duration: 2000,
          });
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

  // Instruções específicas por ferramenta
  const getInstructions = () => {
    const instructions: Record<string, string> = {
      'quick-text': 'Posicione o texto no centro da tela e mantenha o dispositivo estável.',
      'full-document': 'Posicione o documento inteiro dentro da moldura e aguarde a captura.',
      'explore-env': 'Mova o dispositivo lentamente ao redor para explorar o ambiente.',
      'money': 'Posicione a nota de dinheiro sobre uma superfície plana e capture.',
      'package': 'Aponte a câmera para o rótulo da embalagem.',
      'describe-image': 'Posicione a imagem ou objeto no centro da tela.',
      'colors': 'Aponte a câmera para o objeto cuja cor deseja identificar.',
      'where-am-i': 'Aguarde enquanto obtemos sua localização atual.',
      'search-object': 'Informe o que você está procurando nas proximidades.',
      'saved-places': 'Seus locais salvos com sinalizador de áudio ativo.',
      'create-route': 'Adicione pontos de passagem (waypoints) para criar sua rota.',
      'virtual-explore': 'Use os controles para navegar virtualmente pelo local.',
      'share-location': 'Compartilhe sua localização atual com outras pessoas.',
    };
    
    return instructions[tool.id] || 'Siga as instruções na tela.';
  };

  const getTips = () => {
    const tips: Record<string, string[]> = {
      'quick-text': [
        'Melhor em ambientes bem iluminados',
        'Mantenha distância de 20-30cm do texto',
        'Evite reflexos e sombras',
      ],
      'explore-env': [
        'Use fones de ouvido para melhor experiência com áudio 3D',
        'Mova-se lentamente para detecção precisa',
        'Funciona melhor em ambientes internos',
      ],
      'where-am-i': [
        'Certifique-se de estar conectado à internet',
        'Ative o GPS para melhor precisão',
        'Funciona melhor ao ar livre',
      ],
    };
    
    return tips[tool.id] || [];
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-4 pb-32">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={onBack}
          className="gap-2 border-neutral-300"
        >
          <ArrowLeft size={20} />
          Voltar
        </Button>

        {/* Tool Title */}
        <div>
          <Badge variant="outline" className="mb-2 border-neutral-300">
            {tool.category === 'camera' ? 'Ferramenta de Câmera' : 'Ferramenta de Navegação'}
          </Badge>
          <h1 className="text-3xl mb-2">{tool.name}</h1>
          <p className="text-neutral-600">{getInstructions()}</p>
        </div>

        {/* Capture Area */}
        <Card className="bg-white border-neutral-300 overflow-hidden">
          <div className="aspect-video relative">
            {uploadedImage ? (
              <img 
                src={uploadedImage} 
                alt="Imagem carregada" 
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <img
                  src="https://images.unsplash.com/photo-1668775589938-58517ad578b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9kdWN0JTIwcGFja2FnaW5nJTIwbGFiZWx8ZW58MXx8fHwxNzYxNjc3OTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Visualização da câmera"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 border-4 border-dashed border-neutral-300 m-8 rounded-lg pointer-events-none" />
                <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-base text-neutral-700 bg-white/80 px-4 py-2 rounded-lg">
                  Área de Captura
                </p>
              </>
            )}
          </div>
        </Card>

        {/* Action Button */}
        <Button
          onClick={handleCapture}
          disabled={isProcessing}
          className="w-full bg-neutral-900 hover:bg-neutral-800 text-white py-6 text-lg"
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 animate-spin" size={24} />
              Processando...
            </>
          ) : (
            <>
              <Camera className="mr-2" size={24} />
              {tool.category === 'camera' ? 'Capturar' : 'Ativar'}
            </>
          )}
        </Button>

        {/* Result */}
        {result && (
          <Card className="bg-green-50 border-green-200 p-4">
            <h3 className="mb-2 text-green-900">Resultado</h3>
            <p className="text-neutral-700">{result}</p>
          </Card>
        )}

        {/* Tips */}
        {getTips().length > 0 && (
          <Card className="bg-blue-50 border-blue-200 p-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="text-blue-700 flex-shrink-0 mt-1" size={20} />
              <div>
                <h3 className="mb-2 text-blue-900">Dicas de Uso</h3>
                <ul className="space-y-1 text-sm text-neutral-700">
                  {getTips().map((tip, index) => (
                    <li key={index} className="flex gap-2">
                      <span className="text-blue-600">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Fixed Upload Button */}
      {tool.category === 'camera' && (
        <div className="fixed bottom-6 right-6 flex flex-col gap-3">
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="bg-purple-600 hover:bg-purple-500 text-white p-5 rounded-full border-4 border-white shadow-2xl transition-colors">
              <Upload size={32} />
            </div>
          </label>

          {uploadedImage && (
            <button
              onClick={() => {
                setUploadedImage(null);
                setResult(null);
                toast.info('🔄 Imagem removida', {
                  duration: 2000,
                });
              }}
              className="bg-orange-600 hover:bg-orange-500 text-white px-5 py-3 rounded-full border-4 border-white shadow-2xl transition-colors text-sm"
            >
              Limpar
            </button>
          )}
        </div>
      )}
    </div>
  );
}
