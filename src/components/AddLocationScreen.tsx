import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { MapPreview } from './MapPreview';
import { ArrowLeft, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type AddLocationScreenProps = {
  onBack: () => void;
  onSave: (location: { name: string; address: string }) => void;
};

export function AddLocationScreen({ onBack, onSave }: AddLocationScreenProps) {
  const [isDetectingLocation, setIsDetectingLocation] = useState(true);
  const [locationName, setLocationName] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [locationCoords, setLocationCoords] = useState({ lat: -23.5505, lng: -46.6333 });

  useEffect(() => {
    // Simula detecção de localização ao abrir a tela
    setTimeout(() => {
      const mockLocationsData = [
        { address: 'Rua das Acácias, 234', lat: -23.5505, lng: -46.6333 },
        { address: 'Av. dos Trabalhadores, 567', lat: -23.5489, lng: -46.6388 },
        { address: 'Rua do Sol, 89', lat: -23.5558, lng: -46.6396 },
        { address: 'Praça da Liberdade, 12', lat: -23.5475, lng: -46.6361 },
        { address: 'Av. Central, 345', lat: -23.5533, lng: -46.6342 },
        { address: 'Rua da Esperança, 678', lat: -23.5520, lng: -46.6380 },
      ];
      const randomLoc = mockLocationsData[Math.floor(Math.random() * mockLocationsData.length)];
      setLocationAddress(randomLoc.address);
      setLocationCoords({ lat: randomLoc.lat, lng: randomLoc.lng });
      setIsDetectingLocation(false);
      
      toast.success('📍 Localização detectada', {
        description: randomLoc.address,
        duration: 3000,
      });
    }, 2000);
  }, []);

  const handleSave = () => {
    if (!locationName.trim()) {
      toast.error('❌ Nome obrigatório', {
        description: 'Por favor, dê um nome ao local',
        duration: 2000,
      });
      return;
    }

    onSave({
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
            <MapPin className="text-green-400" size={32} />
            <h1 className="text-3xl">Adicionar Local Atual</h1>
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

        {isDetectingLocation ? (
          <Card className="bg-neutral-900 border-4 border-white p-12">
            <div className="flex flex-col items-center justify-center">
              <Loader2 className="w-16 h-16 text-green-400 animate-spin mb-4" />
              <h2 className="text-xl mb-2">Detectando sua localização atual...</h2>
              <p className="text-base text-white">Obtendo coordenadas GPS...</p>
            </div>
          </Card>
        ) : (
          <>
            {/* Info Badge */}
            <div className="bg-yellow-400 border-4 border-yellow-500 rounded-lg p-5">
              <p className="text-black text-base">
                💡 Este local será salvo com sua posição GPS atual para navegação futura
              </p>
            </div>

            {/* Location Name Input */}
            <Card className="bg-neutral-900 border-4 border-white p-6">
              <div className="space-y-3">
                <Label htmlFor="location-name" className="text-base text-white">
                  Nome do Local *
                </Label>
                <Input
                  id="location-name"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder="Ex: Padaria favorita"
                  className="bg-black border-4 border-white text-white text-lg py-8 px-4 placeholder:text-neutral-500"
                  autoFocus
                />
              </div>
            </Card>

            {/* Address Display */}
            <Card className="bg-neutral-900 border-4 border-white p-6">
              <div className="space-y-3">
                <Label htmlFor="location-address" className="text-base text-white">
                  Endereço Detectado
                </Label>
                <Input
                  id="location-address"
                  value={locationAddress}
                  onChange={(e) => setLocationAddress(e.target.value)}
                  className="bg-black border-4 border-white text-white text-lg py-8 px-4"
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
                className="flex-1 bg-green-600 hover:bg-green-500 border-4 border-green-400 text-white py-8 text-lg gap-2"
              >
                <MapPin size={20} />
                Salvar Local
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
