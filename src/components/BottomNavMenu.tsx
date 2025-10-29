import { Navigation, Camera, MapPin } from 'lucide-react';
import { ICON_SIZES } from './DesignSystem';

type BottomNavMenuProps = {
  currentScreen: 'navigation' | 'camera' | 'locations';
  onNavigationClick: () => void;
  onCameraClick: () => void;
  onLocationsClick: () => void;
};

export function BottomNavMenu({
  currentScreen,
  onNavigationClick,
  onCameraClick,
  onLocationsClick,
}: BottomNavMenuProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-neutral-900 border-t-4 border-white">
      <div className="max-w-2xl mx-auto grid grid-cols-3">
        {/* Navegação */}
        <button
          onClick={onNavigationClick}
          className={`flex flex-col items-center justify-center py-4 transition-colors ${
            currentScreen === 'navigation'
              ? 'bg-blue-600 text-white'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Navigation size={ICON_SIZES.lg} />
          <span className="mt-1">Navegação</span>
        </button>

        {/* Locais */}
        <button
          onClick={onLocationsClick}
          className={`flex flex-col items-center justify-center py-4 transition-colors ${
            currentScreen === 'locations'
              ? 'bg-blue-600 text-white'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <MapPin size={ICON_SIZES.lg} />
          <span className="mt-1">Locais</span>
        </button>

        {/* Câmera */}
        <button
          onClick={onCameraClick}
          className={`flex flex-col items-center justify-center py-4 transition-colors ${
            currentScreen === 'camera'
              ? 'bg-blue-600 text-white'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Camera size={ICON_SIZES.lg} />
          <span className="mt-1">Câmera</span>
        </button>
      </div>
    </div>
  );
}
