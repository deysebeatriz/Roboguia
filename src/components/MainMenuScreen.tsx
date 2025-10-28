import { Button } from './ui/button';
import { Card } from './ui/card';
import { Camera, MapPin, ArrowLeft } from 'lucide-react';

type MainMenuScreenProps = {
  userName: string;
  onNavigateTo: (screen: 'navigation') => void;
  onOpenCameraSubmenu: () => void;
  onOpenLocationSubmenu: () => void;
};

export function MainMenuScreen({
  userName,
  onNavigateTo,
  onOpenCameraSubmenu,
  onOpenLocationSubmenu,
}: MainMenuScreenProps) {
  return (
    <div className="min-h-screen bg-neutral-50 p-4 pb-20">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={() => onNavigateTo('navigation')}
          className="gap-2 border-neutral-300"
        >
          <ArrowLeft size={20} />
          Voltar para Navegação
        </Button>

        {/* Greeting */}
        <div className="text-center py-6">
          <h1 className="text-3xl mb-2">Olá, {userName}</h1>
          <p className="text-neutral-600">O que gostaria de fazer hoje?</p>
        </div>

        {/* Category Buttons */}
        <div className="space-y-4">
          {/* Camera Category */}
          <Card
            className="p-6 border-neutral-300 hover:border-neutral-400 cursor-pointer transition-all hover:shadow-md bg-white"
            onClick={onOpenCameraSubmenu}
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                <Camera size={32} className="text-slate-700" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl mb-1">Identificar com a Câmera</h2>
                <p className="text-sm text-neutral-600">
                  Leitura de texto, exploração de ambiente, identificação de objetos
                </p>
              </div>
            </div>
          </Card>

          {/* Location Category */}
          <Card
            className="p-6 border-neutral-300 hover:border-neutral-400 cursor-pointer transition-all hover:shadow-md bg-white"
            onClick={onOpenLocationSubmenu}
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-teal-100 flex items-center justify-center flex-shrink-0">
                <MapPin size={32} className="text-teal-700" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl mb-1">Navegação e Locais</h2>
                <p className="text-sm text-neutral-600">
                  GPS, áudio 3D, locais salvos e criação de rotas
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
