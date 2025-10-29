import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { BottomNavMenu } from './BottomNavMenu';
import { Input } from './ui/input';
import { AddLocationScreen } from './AddLocationScreen';
import { EditLocationScreen } from './EditLocationScreen';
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
  Loader2,
  Search,
  X as XIcon,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type LocationManagementScreenProps = {
  onBack: () => void;
  onBackToCamera: () => void;
  onNavigateToLocation?: (destination: { name: string; address: string; distance: string }) => void;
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

// Banco de dados simulado de locais para pesquisa
const searchableLocations = [
  { name: 'Shopping Iguatemi', address: 'Av. Brigadeiro Faria Lima, 2232', distance: '3.5 km' },
  { name: 'Parque Ibirapuera', address: 'Av. Pedro Álvares Cabral, s/n', distance: '4.2 km' },
  { name: 'Mercado Municipal', address: 'Rua da Cantareira, 306', distance: '6.1 km' },
  { name: 'Teatro Municipal', address: 'Praça Ramos de Azevedo, s/n', distance: '5.8 km' },
  { name: 'Estação da Luz', address: 'Praça da Luz, 1', distance: '7.0 km' },
  { name: 'MASP', address: 'Av. Paulista, 1578', distance: '5.5 km' },
  { name: 'Padaria Moderna', address: 'Rua Augusta, 1234', distance: '1.8 km' },
  { name: 'Farmácia São Paulo', address: 'Rua Consolação, 567', distance: '2.1 km' },
  { name: 'Hospital das Clínicas', address: 'Av. Dr. Enéas de Carvalho Aguiar, 255', distance: '4.7 km' },
  { name: 'Universidade de São Paulo', address: 'Rua da Reitoria, 374', distance: '8.3 km' },
];

export function LocationManagementScreen({ onBack, onBackToCamera, onNavigateToLocation }: LocationManagementScreenProps) {
  const [locations, setLocations] = useState<SavedLocation[]>(mockLocations);
  const [activeView, setActiveView] = useState<'main' | 'list' | 'create-route' | 'virtual-explore' | 'add-location' | 'edit-location'>('main');
  
  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SavedLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Edit location state
  const [editingLocation, setEditingLocation] = useState<SavedLocation | null>(null);

  const handleAddCurrentLocation = () => {
    setActiveView('add-location');
  };

  const handleSaveNewLocation = (location: { name: string; address: string }) => {
    const newLocation: SavedLocation = {
      id: Date.now().toString(),
      name: location.name,
      address: location.address,
      distance: '0 m',
    };

    setLocations(prev => [newLocation, ...prev]);
    
    toast.success('✅ Local salvo com sucesso!', {
      description: `"${location.name}" foi adicionado aos seus locais`,
      duration: 3000,
    });

    setActiveView('main');
  };

  const handleNavigateToLocation = (location: SavedLocation) => {
    if (onNavigateToLocation) {
      onNavigateToLocation({
        name: location.name,
        address: location.address,
        distance: location.distance || '0 m',
      });
      toast.success('🧭 Navegação iniciada', {
        description: `Guiando para ${location.name}. Sinalizador de áudio ativado.`,
        duration: 3000,
      });
    }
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

  const handleEditLocation = (location: SavedLocation) => {
    setEditingLocation(location);
    setActiveView('edit-location');
  };

  const handleSaveEditedLocation = (location: { id: string; name: string; address: string }) => {
    setLocations(prev => prev.map(loc => 
      loc.id === location.id 
        ? { ...loc, name: location.name, address: location.address }
        : loc
    ));

    toast.success('✅ Local atualizado!', {
      description: `"${location.name}" foi atualizado com sucesso`,
      duration: 3000,
    });

    setEditingLocation(null);
    setActiveView('list');
  };

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    
    try {
      // Busca nos locais salvos
      const lowerQuery = query.toLowerCase();
      const savedMatches = locations.filter(loc => 
        loc.name.toLowerCase().includes(lowerQuery) ||
        loc.address.toLowerCase().includes(lowerQuery)
      );
      
      // Busca no OpenStreetMap Nominatim API
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(query)}&` +
        `format=json&` +
        `limit=10&` +
        `countrycodes=br&` +
        `addressdetails=1`,
        {
          headers: {
            'User-Agent': 'RoboGuia App'
          }
        }
      );
      
      const data = await response.json();
      
      // Processa resultados do OpenStreetMap
      const osmMatches = data.map((place: any) => {
        // Calcula distância aproximada (coordenadas de São Paulo como referência)
        const userLat = -23.5505;
        const userLon = -46.6333;
        const placeLat = parseFloat(place.lat);
        const placeLon = parseFloat(place.lon);
        
        // Fórmula de Haversine simplificada para distância aproximada
        const R = 6371; // Raio da Terra em km
        const dLat = (placeLat - userLat) * Math.PI / 180;
        const dLon = (placeLon - userLon) * Math.PI / 180;
        const a = 
          Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(userLat * Math.PI / 180) * Math.cos(placeLat * Math.PI / 180) *
          Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        // Formata a distância
        const formattedDistance = distance < 1 
          ? `${Math.round(distance * 1000)} m`
          : `${distance.toFixed(1)} km`;
        
        return {
          id: `osm-${place.place_id}`,
          name: place.name || place.display_name.split(',')[0],
          address: place.display_name,
          distance: formattedDistance,
        };
      });
      
      // Combina resultados (salvos primeiro)
      const combined = [...savedMatches, ...osmMatches];
      setSearchResults(combined);
      setIsSearching(false);
    } catch (error) {
      console.error('Erro ao buscar locais:', error);
      toast.error('❌ Erro na pesquisa', {
        description: 'Não foi possível buscar locais. Tente novamente.',
        duration: 3000,
      });
      setIsSearching(false);
    }
  };

  // Debounce para pesquisa
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) {
        performSearch(searchQuery);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [searchQuery, locations]);

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setIsSearching(false);
  };

  const handleNavigateToSearchResult = (location: SavedLocation) => {
    handleNavigateToLocation(location);
    handleClearSearch();
  };

  // Add Location Screen
  if (activeView === 'add-location') {
    return (
      <AddLocationScreen
        onBack={() => setActiveView('main')}
        onSave={handleSaveNewLocation}
      />
    );
  }

  // Edit Location Screen
  if (activeView === 'edit-location' && editingLocation) {
    return (
      <EditLocationScreen
        location={editingLocation}
        onBack={() => {
          setEditingLocation(null);
          setActiveView('list');
        }}
        onSave={handleSaveEditedLocation}
      />
    );
  }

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

  if (activeView === 'list') {
    return (
      <div className="min-h-screen bg-black text-white p-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl">Gerenciar Locais</h1>
            <Button
              onClick={() => setActiveView('main')}
              variant="outline"
              className="gap-2 bg-black border-4 border-white text-white hover:bg-white hover:text-black px-6 py-6"
            >
              <ArrowLeft size={24} />
              Voltar
            </Button>
          </div>

          <Card className="bg-yellow-400 border-4 border-yellow-500 p-5">
            <p className="text-black text-base">
              ✏️ Toque no botão de edição para modificar o nome ou endereço. Use o botão de lixeira para excluir um local permanentemente.
            </p>
          </Card>

          {locations.length === 0 ? (
            <Card className="bg-neutral-900 border-4 border-white p-12">
              <div className="text-center">
                <MapPin size={60} className="mx-auto mb-4 text-neutral-600" />
                <h3 className="mb-2 text-xl text-white">Nenhum local salvo</h3>
                <p className="text-base text-white mb-6">
                  Adicione locais usando o botão "Adicionar Local Atual"
                </p>
                <Button
                  onClick={() => setActiveView('main')}
                  className="bg-green-600 hover:bg-green-500 border-4 border-green-400 py-6 px-8 text-base"
                >
                  <Plus className="mr-2" size={20} />
                  Voltar
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {locations.map((location) => (
                <Card key={location.id} className="p-5 bg-neutral-900 border-4 border-white">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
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

                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        onClick={() => handleEditLocation(location)}
                        className="bg-blue-600 hover:bg-blue-500 border-2 border-blue-400 p-3"
                      >
                        <Edit size={20} />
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
          )}

          <div className="bg-neutral-900 border-4 border-white rounded-lg p-5">
            <p className="text-white text-base text-center">
              Total de locais salvos: <span className="text-green-400">{locations.length}</span>
            </p>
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
        </div>

        {/* Search Bar */}
        <Card className="bg-neutral-900 border-4 border-white p-4">
          <div className="flex items-center gap-3">
            <Search size={28} className="text-yellow-400 flex-shrink-0" />
            <div className="flex-1 relative">
              <Input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (!e.target.value.trim()) {
                    setSearchResults([]);
                    setIsSearching(false);
                  } else {
                    setIsSearching(true);
                  }
                }}
                placeholder="Pesquisar local ou endereço..."
                className="bg-black border-0 text-white text-base py-6 px-4 pr-12 placeholder:text-neutral-500"
              />
              {searchQuery && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white hover:text-red-400 transition-colors"
                  aria-label="Limpar pesquisa"
                >
                  <XIcon size={24} />
                </button>
              )}
            </div>
          </div>
          
          {/* Search feedback */}
          {searchQuery && (
            <div className="mt-3 pt-3 border-t-2 border-white">
              <p className="text-white text-sm flex items-center gap-2">
                {isSearching ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-yellow-400" />
                    Pesquisando no OpenStreetMap...
                  </>
                ) : (
                  <>
                    <Search size={16} className="text-green-400" />
                    {searchResults.length} {searchResults.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
                  </>
                )}
              </p>
            </div>
          )}
        </Card>

        {/* Search Results */}
        {searchQuery && searchResults.length > 0 && (
          <div>
            <h2 className="mb-4 flex items-center gap-3 text-xl">
              <Search size={28} className="text-yellow-400" />
              <span>Resultados da Pesquisa</span>
            </h2>
            
            <div className="space-y-4">
              {searchResults.map((location, index) => (
                <Card key={`${location.id}-${index}`} className="p-4 bg-blue-900 border-4 border-blue-400">
                  <div className="flex gap-3">
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-500 to-yellow-700 flex items-center justify-center flex-shrink-0">
                      <MapPin size={24} className="text-white" />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="text-white">{location.name}</h3>
                        {location.distance && (
                          <Badge variant="outline" className="bg-yellow-400 border-2 border-yellow-300 text-black text-xs px-2 py-0.5 flex-shrink-0">
                            {location.distance}
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-white text-sm mb-2">{location.address}</p>
                      
                      {/* Action Button */}
                      <Button
                        size="sm"
                        onClick={() => handleNavigateToSearchResult(location)}
                        className="bg-green-600 hover:bg-green-500 border-2 border-green-400 text-white px-4 py-2 gap-2 w-full h-auto text-sm"
                      >
                        <Navigation size={18} />
                        <span>Iniciar Navegação</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* No Results Message */}
        {searchQuery && !isSearching && searchResults.length === 0 && (
          <Card className="bg-red-900 border-4 border-red-400 p-6">
            <div className="text-center">
              <Search size={48} className="mx-auto mb-3 text-red-300" />
              <h3 className="text-xl mb-2 text-white">Nenhum resultado encontrado</h3>
              <p className="text-white text-sm mb-4">
                Tente usar palavras-chave diferentes ou verifique a ortografia
              </p>
              <Button
                onClick={handleClearSearch}
                className="bg-white hover:bg-neutral-200 text-black border-2 border-white px-4 py-2"
              >
                Limpar Pesquisa
              </Button>
            </div>
          </Card>
        )}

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
              <Card key={location.id} className="p-4 bg-neutral-900 border-4 border-white">
                <div className="flex gap-3">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center flex-shrink-0">
                    <MapPin size={24} className="text-white" />
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="text-white">{location.name}</h3>
                      {location.distance && (
                        <Badge variant="outline" className="bg-yellow-400 border-0 text-black text-xs px-2 py-0.5 flex-shrink-0">
                          {location.distance}
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-neutral-400 text-sm mb-2">{location.address}</p>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleNavigateToLocation(location)}
                        className="bg-green-600 hover:bg-green-500 border-2 border-green-400 text-white px-3 py-1.5 gap-1.5 flex-1 h-auto text-sm"
                      >
                        <Navigation size={16} />
                        <span>Navegar</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleShareLocation(location)}
                        className="bg-blue-600 hover:bg-blue-500 border-2 border-blue-400 text-white px-3 py-1.5 gap-1.5 flex-1 h-auto text-sm"
                      >
                        <Share2 size={16} />
                        <span>Compartilhar</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Voice Instructions */}
        <div className="bg-yellow-500 border-4 border-yellow-400 rounded-lg p-5">
          <p className="text-black">
            💡 Você pode dizer "Adicionar local", "Criar rota" ou "Explorar virtual" para ativar essas funcionalidades diretamente.
          </p>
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
