import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { BottomNavMenu } from './BottomNavMenu';
import {
  ArrowLeft,
  MapPin,
  Plus,
  Edit,
  Route,
  Eye,
  Share2,
  Trash2,
  Navigation,
  Mic,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type LocationManagementScreenProps = {
  onBack: () => void;
  onBackToCamera: () => void;
};

type SavedLocation = {
  id: string;
  name: string;
  address: string;
  distance?: string;
};

const mockLocations: SavedLocation[] = [
  { id: '1', name: 'Casa', address: 'Rua das Flores, 123', distance: '2.3 km' },
  { id: '2', name: 'Trabalho', address: 'Av. Paulista, 1000', distance: '5.7 km' },
  { id: '3', name: 'Mercado', address: 'Rua do Comércio, 456', distance: '800 m' },
  { id: '4', name: 'Academia', address: 'Av. Principal, 789', distance: '1.2 km' },
];

export function LocationManagementScreen({ onBack, onBackToCamera }: LocationManagementScreenProps) {
  const [locations, setLocations] = useState<SavedLocation[]>(mockLocations);
  const [activeView, setActiveView] = useState<'main' | 'list' | 'create-route' | 'virtual-explore'>('main');

  const handleAddCurrentLocation = () => {
    toast.success('📍 Local adicionado', {
      description: 'Localização atual salva como "Novo Local"',
      duration: 3000,
    });
  };

  const handleNavigateToLocation = (location: SavedLocation) => {
    toast.success('🧭 Navegação iniciada', {
      description: `Guiando para ${location.name}. Sinalizador de áudio ativado.`,
      duration: 4000,
    });
    onBackToCamera();
  };

  const handleDeleteLocation = (id: string) => {
    setLocations(prev => prev.filter(loc => loc.id !== id));
    toast.info('🗑️ Local removido', {
      duration: 2000,
    });
  };

  const handleCreateRoute = () => {
    setActiveView('create-route');
    toast.info('🗺️ Modo de criação de rota', {
      description: 'Adicione waypoints para criar sua rota',
      duration: 3000,
    });
  };

  const handleVirtualExplore = () => {
    setActiveView('virtual-explore');
    toast.info('👁️ Exploração virtual ativada', {
      description: 'Use os controles para navegar virtualmente',
      duration: 3000,
    });
  };

  const handleShareLocation = (location: SavedLocation) => {
    toast.success('✅ Local compartilhado', {
      description: 'Link copiado para área de transferência',
      duration: 3000,
    });
  };

  if (activeView === 'create-route') {
    return (
      <div className="min-h-screen bg-black text-white p-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl">Criar Rota</h1>
            <Button
              onClick={() => setActiveView('main')}
              variant="outline"
              className="gap-2 bg-black border-4 border-white text-white hover:bg-white hover:text-black px-6 py-6"
            >
              <ArrowLeft size={24} />
              Voltar
            </Button>
          </div>

          <Card className="bg-neutral-900 border-4 border-white p-8">
            <div className="text-center py-8">
              <Route size={80} className="mx-auto mb-6 text-white" />
              <h3 className="mb-3 text-xl">Adicione pontos de passagem</h3>
              <p className="text-base text-white mb-6">
                Diga "Adicionar waypoint" ou pesquise um endereço
              </p>
              <Button className="bg-blue-600 hover:bg-blue-500 border-4 border-blue-400 py-6 px-8 text-lg">
                <Plus className="mr-2" size={28} />
                Adicionar Waypoint
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (activeView === 'virtual-explore') {
    return (
      <div className="min-h-screen bg-black text-white p-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl">Exploração Virtual</h1>
            <Button
              onClick={() => setActiveView('main')}
              variant="outline"
              className="gap-2 bg-black border-4 border-white text-white hover:bg-white hover:text-black px-6 py-6"
            >
              <ArrowLeft size={24} />
              Voltar
            </Button>
          </div>

          <Card className="bg-neutral-900 border-4 border-white overflow-hidden">
            <div className="aspect-video bg-neutral-900 flex items-center justify-center">
              <Eye size={80} className="text-white" />
            </div>
          </Card>

          <Card className="bg-yellow-400 border-4 border-yellow-500 p-5">
            <p className="text-black text-base">
              🗺️ Exploração virtual permite navegar por ruas antes de visitar. Use gestos de deslizar ou comandos de voz como "Virar à direita" ou "Seguir em frente".
            </p>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Button className="bg-blue-600 hover:bg-blue-500 border-4 border-blue-400 py-8 text-lg">
              ← Esquerda
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-500 border-4 border-blue-400 py-8 text-lg">
              Direita →
            </Button>
            <Button className="bg-green-600 hover:bg-green-500 border-4 border-green-400 py-8 text-lg col-span-2">
              ↑ Avançar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 pb-24">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl">Meus Locais e Rotas</h1>
          </div>
          <Button
            onClick={onBack}
            variant="outline"
            className="gap-2 bg-black border-4 border-white text-white hover:bg-white hover:text-black px-6 py-6"
          >
            <ArrowLeft size={24} />
            Voltar
          </Button>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-2 gap-4">
          <Card
            onClick={handleAddCurrentLocation}
            className="p-6 bg-neutral-900 border-4 border-white hover:border-yellow-400 cursor-pointer"
          >
            <Plus className="mb-3 text-green-400" size={36} />
            <h3 className="text-base text-white">Adicionar Local Atual</h3>
          </Card>

          <Card
            onClick={() => setActiveView('list')}
            className="p-6 bg-neutral-900 border-4 border-white hover:border-yellow-400 cursor-pointer"
          >
            <Edit className="mb-3 text-blue-400" size={36} />
            <h3 className="text-base text-white">Gerenciar Locais</h3>
          </Card>

          <Card
            onClick={handleCreateRoute}
            className="p-6 bg-neutral-900 border-4 border-white hover:border-yellow-400 cursor-pointer"
          >
            <Route className="mb-3 text-purple-400" size={36} />
            <h3 className="text-base text-white">Criar Nova Rota</h3>
          </Card>

          <Card
            onClick={handleVirtualExplore}
            className="p-6 bg-neutral-900 border-4 border-white hover:border-yellow-400 cursor-pointer"
          >
            <Eye className="mb-3 text-cyan-400" size={36} />
            <h3 className="text-base text-white">Explorar Virtual</h3>
          </Card>
        </div>

        {/* Saved Locations */}
        <div>
          <h2 className="mb-4 flex items-center gap-3 text-xl">
            <MapPin size={28} className="text-white" />
            <span>Locais Salvos ({locations.length})</span>
          </h2>
          
          <div className="space-y-4">
            {locations.map((location) => (
              <Card key={location.id} className="p-5 bg-neutral-900 border-4 border-white">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-lg bg-teal-600 flex items-center justify-center flex-shrink-0">
                    <MapPin size={28} className="text-white" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="mb-2 text-lg text-white">{location.name}</h3>
                    <p className="text-base text-white mb-2">{location.address}</p>
                    {location.distance && (
                      <Badge variant="outline" className="bg-yellow-400 border-0 text-black text-sm px-3 py-1">
                        {location.distance}
                      </Badge>
                    )}
                  </div>

                  <div className="flex gap-2 flex-shrink-0 flex-col">
                    <Button
                      size="sm"
                      onClick={() => handleNavigateToLocation(location)}
                      className="bg-green-600 hover:bg-green-500 border-2 border-green-400 p-3"
                    >
                      <Navigation size={20} />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleShareLocation(location)}
                      className="bg-blue-600 hover:bg-blue-500 border-2 border-blue-400 text-white p-3"
                    >
                      <Share2 size={20} />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteLocation(location.id)}
                      className="bg-red-600 hover:bg-red-500 border-2 border-red-400 text-white p-3"
                    >
                      <Trash2 size={20} />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Voice Instructions */}
        <div className="text-center text-base text-white bg-neutral-900 p-4 rounded-lg border-2 border-white">
          <p>Diga "Adicionar local", "Criar rota" ou "Explorar virtual"</p>
        </div>
      </div>

      {/* Floating Microphone Icon */}
      <div className="fixed bottom-24 right-8">
        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center border-4 border-white shadow-2xl">
          <Mic size={32} className="text-white" />
        </div>
      </div>

      {/* Bottom Navigation Menu */}
      <BottomNavMenu
        currentScreen="locations"
        onNavigationClick={onBackToCamera}
        onCameraClick={() => onBack()}
        onLocationsClick={() => {}}
      />
    </div>
  );
}
