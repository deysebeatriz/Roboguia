import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { MapPreview } from './MapPreview';
import { ArrowLeft, Edit } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type SavedLocation = {
  id: string;
  name: string;
  address: string;
  distance?: string;
};

type EditLocationScreenProps = {
  location: SavedLocation;
  onBack: () => void;
  onSave: (location: { id: string; name: string; address: string }) => void;
};

export function EditLocationScreen({ location, onBack, onSave }: EditLocationScreenProps) {
  const [locationName, setLocationName] = useState(location.name);
  const [locationAddress, setLocationAddress] = useState(location.address);
  const [locationCoords] = useState({
    lat: -23.5505 + (Math.random() - 0.5) * 0.02,
    lng: -46.6333 + (Math.random() - 0.5) * 0.02
  });

  const handleSave = () => {
    if (!locationName.trim()) {
      toast.error('❌ Nome obrigatório', {
        description: 'Por favor, dê um nome ao local',
        duration: 2000,
      });
      return;
    }

    onSave({
      id: location.id,
      name: locationName,
      address: locationAddress,
    });
  };

  const handleCancel = () => {
    onBack();
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 pb-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Edit className="text-blue-400" size={32} />
            <h1 className="text-3xl">Editar Local</h1>
          </div>
          <Button
            onClick={handleCancel}
            variant="ghost"
            className="gap-2 bg-transparent border-0 text-white hover:bg-white/30 hover:text-white px-6 py-6 text-lg"
          >
            <ArrowLeft size={24} />
            Voltar
          </Button>
        </div>

        {/* Info Badge */}
        <div className="bg-yellow-400 border-4 border-yellow-500 rounded-lg p-5">
          <p className="text-black text-base">
            💡 As coordenadas GPS deste local permanecerão as mesmas
          </p>
        </div>

        {/* Location Name Input */}
        <Card className="bg-neutral-900 border-4 border-white p-6">
          <div className="space-y-3">
            <Label htmlFor="edit-location-name" className="text-base text-white">
              Nome do Local *
            </Label>
            <Input
              id="edit-location-name"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="Ex: Padaria favorita"
              className="bg-black border-4 border-white text-white text-lg py-8 px-4 placeholder:text-neutral-500"
              autoFocus
            />
          </div>
        </Card>

        {/* Address Input */}
        <Card className="bg-neutral-900 border-4 border-white p-6">
          <div className="space-y-3">
            <Label htmlFor="edit-location-address" className="text-base text-white">
              Endereço
            </Label>
            <Input
              id="edit-location-address"
              value={locationAddress}
              onChange={(e) => setLocationAddress(e.target.value)}
              placeholder="Ex: Rua das Flores, 123"
              className="bg-black border-4 border-white text-white text-lg py-8 px-4 placeholder:text-neutral-500"
            />
          </div>
        </Card>

        {/* Maps Preview */}
        <Card className="bg-neutral-900 border-4 border-white p-6">
          <div className="space-y-3">
            <Label className="text-base text-white">
              Localização no Mapa
            </Label>
            <div className="border-4 border-white rounded-lg overflow-hidden">
              <MapPreview
                latitude={locationCoords.lat}
                longitude={locationCoords.lng}
                label={locationAddress}
              />
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button
            onClick={handleCancel}
            variant="outline"
            className="flex-1 bg-black border-4 border-white text-white hover:bg-white hover:text-black py-8 text-lg"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1 bg-blue-600 hover:bg-blue-500 border-4 border-blue-400 text-white py-8 text-lg gap-2"
          >
            <Edit size={20} />
            Salvar Alterações
          </Button>
        </div>
      </div>
    </div>
  );
}
