import { useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { BottomNavMenu } from './BottomNavMenu';
import {
  ArrowLeft,
  FileText,
  ScanText,
  Banknote,
  Package,
  Sparkles,
  Mic,
} from 'lucide-react';
import { ICON_SIZES } from './DesignSystem';
import { AudioFeedback } from './AudioFeedback';

type ReadingTool = 'quick-text' | 'full-document' | 'money' | 'package';

type ToolsMenuProps = {
  onBack: () => void;
  onOpenReadingTool: (tool: ReadingTool) => void;
  onOpenAIDescription: () => void;
  onOpenLocationManagement: () => void;
};

const tools = [
  {
    id: 'ai-description',
    name: 'Descrever Imagem (IA)',
    icon: Sparkles,
    description: 'Descrição detalhada de cenas e perguntas sobre imagens',
    action: 'ai',
  },
  {
    id: 'quick-text' as ReadingTool,
    name: 'Escanear Texto',
    icon: FileText,
    description: 'Leitura instantânea de placas, avisos e textos curtos',
    action: 'reading',
  },
  {
    id: 'full-document' as ReadingTool,
    name: 'Ler Documento Inteiro',
    icon: ScanText,
    description: 'Captura e leitura de documentos completos',
    action: 'reading',
  },
  {
    id: 'money' as ReadingTool,
    name: 'Identificar Dinheiro',
    icon: Banknote,
    description: 'Reconhecimento de notas e moedas',
    action: 'reading',
  },
  {
    id: 'package' as ReadingTool,
    name: 'Verificar Embalagem',
    icon: Package,
    description: 'Leitura de rótulos e informações de produtos',
    action: 'reading',
  },
];

export function ToolsMenu({
  onBack,
  onOpenReadingTool,
  onOpenAIDescription,
  onOpenLocationManagement,
}: ToolsMenuProps) {
  // Anuncia as opções ao entrar na tela
  useEffect(() => {
    const toolsList = tools.map(t => t.name).join(', ');
    setTimeout(() => {
      AudioFeedback.speak(`Ferramentas disponíveis: ${toolsList}`);
    }, 1000);
  }, []);

  const handleToolSelect = (tool: typeof tools[number]) => {
    AudioFeedback.announceAction(`Abrindo ${tool.name}`);
    
    if (tool.action === 'reading') {
      onOpenReadingTool(tool.id as ReadingTool);
    } else if (tool.action === 'ai') {
      onOpenAIDescription();
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 relative pb-32">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1>Ferramentas</h1>
        </div>

        {/* Voice Instructions */}
        <div className="bg-yellow-500 border-4 border-yellow-400 rounded-lg p-5">
          <p className="text-black">
            💡 Você pode dizer "Ler texto rápido", "Identificar dinheiro" ou o nome de qualquer ferramenta para ativá-la diretamente.
          </p>
        </div>

        {/* Tools List */}
        <div className="space-y-4">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Card
                key={tool.id}
                onClick={() => handleToolSelect(tool)}
                className="p-6 bg-neutral-900 border-2 border-white hover:bg-neutral-800 hover:border-yellow-400 cursor-pointer transition-all shadow-lg"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                    <Icon size={ICON_SIZES.lg} className="text-black" />
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-2 text-white">{tool.name}</h3>
                    <p className="text-neutral-300">{tool.description}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Bottom Navigation Menu */}
      <BottomNavMenu
        currentScreen="camera"
        onNavigationClick={onBack}
        onCameraClick={onBack}
        onLocationsClick={onOpenLocationManagement}
      />
    </div>
  );
}
