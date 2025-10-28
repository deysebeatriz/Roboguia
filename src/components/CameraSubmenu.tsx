import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  ArrowLeft,
  FileText,
  ScanText,
  Scan,
  Banknote,
  Package,
  Image,
  Palette,
} from 'lucide-react';

type Tool = {
  id: string;
  name: string;
  category: 'camera' | 'location';
};

type CameraSubmenuProps = {
  onBack: () => void;
  onSelectTool: (tool: Tool) => void;
};

const tools = [
  { id: 'quick-text', name: 'Ler Texto Rápido', icon: FileText, color: 'bg-blue-100 text-blue-700' },
  { id: 'full-document', name: 'Ler Documento Inteiro', icon: ScanText, color: 'bg-indigo-100 text-indigo-700' },
  { id: 'explore-env', name: 'Explorar Ambiente', icon: Scan, color: 'bg-violet-100 text-violet-700' },
  { id: 'money', name: 'Identificar Dinheiro', icon: Banknote, color: 'bg-emerald-100 text-emerald-700' },
  { id: 'package', name: 'Verificar Embalagem', icon: Package, color: 'bg-amber-100 text-amber-700' },
  { id: 'describe-image', name: 'Descrever Imagem (IA)', icon: Image, color: 'bg-rose-100 text-rose-700' },
  { id: 'colors', name: 'Identificar Cores', icon: Palette, color: 'bg-cyan-100 text-cyan-700' },
];

export function CameraSubmenu({ onBack, onSelectTool }: CameraSubmenuProps) {
  return (
    <div className="min-h-screen bg-neutral-50 p-4 pb-20">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={onBack}
          className="gap-2 border-neutral-300"
        >
          <ArrowLeft size={20} />
          Voltar para Menu
        </Button>

        {/* Title */}
        <div className="py-4">
          <h1 className="text-3xl mb-2">Identificar com a Câmera</h1>
          <p className="text-neutral-600">Escolha uma ferramenta de visão computacional</p>
        </div>

        {/* Tools List */}
        <div className="space-y-3">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Card
                key={tool.id}
                className="p-4 border-neutral-300 hover:border-neutral-400 cursor-pointer transition-all hover:shadow-md bg-white"
                onClick={() => onSelectTool({ id: tool.id, name: tool.name, category: 'camera' })}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-lg ${tool.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={24} />
                  </div>
                  <h3 className="text-lg flex-1">{tool.name}</h3>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
