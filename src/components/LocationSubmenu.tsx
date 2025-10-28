import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  ArrowLeft,
  MapPinned,
  Search,
  Bookmark,
  Route,
  Eye,
  Share2,
} from 'lucide-react';

type Tool = {
  id: string;
  name: string;
  category: 'camera' | 'location';
};

type LocationSubmenuProps = {
  onBack: () => void;
  onSelectTool: (tool: Tool) => void;
};

const tools = [
  { id: 'where-am-i', name: 'Onde Estou?', icon: MapPinned, color: 'bg-sky-100 text-sky-700' },
  { id: 'search-object', name: 'Procurar Objeto', icon: Search, color: 'bg-teal-100 text-teal-700' },
  { id: 'saved-places', name: 'Meus Locais Salvos', icon: Bookmark, color: 'bg-purple-100 text-purple-700' },
  { id: 'create-route', name: 'Criar Rota (Waypoints)', icon: Route, color: 'bg-blue-100 text-blue-700' },
  { id: 'virtual-explore', name: 'Exploração Virtual (Street Preview)', icon: Eye, color: 'bg-green-100 text-green-700' },
  { id: 'share-location', name: 'Compartilhar Local', icon: Share2, color: 'bg-orange-100 text-orange-700' },
];

export function LocationSubmenu({ onBack, onSelectTool }: LocationSubmenuProps) {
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
          <h1 className="text-3xl mb-2">Navegação e Locais</h1>
          <p className="text-neutral-600">Escolha uma ferramenta de GPS e áudio 3D</p>
        </div>

        {/* Tools List */}
        <div className="space-y-3">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Card
                key={tool.id}
                className="p-4 border-neutral-300 hover:border-neutral-400 cursor-pointer transition-all hover:shadow-md bg-white"
                onClick={() => onSelectTool({ id: tool.id, name: tool.name, category: 'location' })}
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
