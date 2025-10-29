import { MapPin } from 'lucide-react';

type MapPreviewProps = {
  latitude: number;
  longitude: number;
  label?: string;
};

export function MapPreview({ latitude, longitude, label }: MapPreviewProps) {
  // Cria URL para imagem estática do mapa usando OpenStreetMap (não requer API key)
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.01},${latitude - 0.01},${longitude + 0.01},${latitude + 0.01}&layer=mapnik&marker=${latitude},${longitude}`;

  return (
    <div className="relative">
      <iframe
        width="100%"
        height="250"
        style={{ border: 0 }}
        loading="lazy"
        src={mapUrl}
        title="Mapa da localização"
        className="rounded-lg"
      />
      
      {/* Overlay com informações */}
      <div className="absolute bottom-3 left-3 right-3 bg-black/80 backdrop-blur-sm border-2 border-white rounded-lg p-3">
        <div className="flex items-center gap-2 text-white">
          <MapPin size={20} className="text-green-400 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            {label && <p className="text-sm mb-1">{label}</p>}
            <p className="text-xs text-neutral-300">
              {latitude.toFixed(6)}°, {longitude.toFixed(6)}°
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
