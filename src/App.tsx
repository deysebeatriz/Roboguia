import { useState } from 'react';
import { MainCameraScreen } from './components/MainCameraScreen';
import { ToolsMenu } from './components/ToolsMenu';
import { ReadingToolScreen } from './components/ReadingToolScreen';
import { AIDescriptionScreen } from './components/AIDescriptionScreen';
import { LocationManagementScreen } from './components/LocationManagementScreen';
import { ActiveNavigationScreen } from './components/ActiveNavigationScreen';
import { GlobalVoiceButton } from './components/GlobalVoiceButton';
import { AudioFeedback } from './components/AudioFeedback';

type Screen = 'main-camera' | 'tools-menu' | 'reading-tool' | 'ai-description' | 'location-management' | 'active-navigation';
type ReadingTool = 'quick-text' | 'full-document' | 'money' | 'package';

type NavigationDestination = {
  name: string;
  address: string;
  distance: string;
} | null;

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('main-camera');
  const [currentTool, setCurrentTool] = useState<ReadingTool | null>(null);
  const [navigationDestination, setNavigationDestination] = useState<NavigationDestination>(null);

  const openToolsMenu = () => {
    setCurrentScreen('tools-menu');
    AudioFeedback.announceScreen('Menu de Ferramentas', 'Escolha uma ferramenta para usar');
  };

  const returnToMainCamera = () => {
    setCurrentScreen('main-camera');
    setCurrentTool(null);
    AudioFeedback.announceScreen('Tela Principal', 'Câmera ativa. Explorando ao redor');
  };

  const openReadingTool = (tool: ReadingTool) => {
    setCurrentTool(tool);
    setCurrentScreen('reading-tool');
    
    const toolNames: Record<ReadingTool, string> = {
      'quick-text': 'Leitura Rápida de Texto. Aponte a câmera para texto curto',
      'full-document': 'Leitura de Documento Inteiro. Alinhe o documento com a moldura',
      'money': 'Identificação de Dinheiro. Aponte para notas ou moedas',
      'package': 'Verificação de Embalagem. Aponte para rótulos de produtos'
    };
    
    AudioFeedback.announceScreen(toolNames[tool]);
  };

  const openAIDescription = () => {
    setCurrentScreen('ai-description');
    AudioFeedback.announceScreen('Descrição com Inteligência Artificial', 'Capture uma foto para análise detalhada');
  };

  const openLocationManagement = () => {
    setCurrentScreen('location-management');
    AudioFeedback.announceScreen('Gestão de Locais e Rotas', 'Gerencie seus locais salvos e inicie navegação');
  };

  const returnToToolsMenu = () => {
    setCurrentScreen('tools-menu');
    AudioFeedback.announceScreen('Menu de Ferramentas');
  };

  const startNavigation = (destination: { name: string; address: string; distance: string }) => {
    setNavigationDestination(destination);
    setCurrentScreen('active-navigation');
    AudioFeedback.announceScreen('Navegação Ativa', `Guiando para ${destination.name}. Sinalizador de áudio ativado`);
  };

  const cancelNavigation = () => {
    setNavigationDestination(null);
    setCurrentScreen('location-management');
    AudioFeedback.announceAction('Navegação cancelada. Voltando para gestão de locais');
  };

  const handleVoiceCommand = (command: string) => {
    // Process voice commands
    if (command.includes('menu') || command.includes('ferramentas')) {
      openToolsMenu();
    } else if (command.includes('câmera') || command.includes('camera') || command.includes('voltar')) {
      returnToMainCamera();
    } else if (command.includes('leitura') || command.includes('ler')) {
      openReadingTool('quick-text');
    } else if (command.includes('descrição') || command.includes('ia') || command.includes('inteligência')) {
      openAIDescription();
    } else if (command.includes('locais') || command.includes('local') || command.includes('navegação')) {
      openLocationManagement();
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900">
      {currentScreen === 'main-camera' && (
        <MainCameraScreen 
          onOpenToolsMenu={openToolsMenu}
          onOpenLocationManagement={openLocationManagement}
          onNavigateToPlace={startNavigation}
        />
      )}
      
      {currentScreen === 'tools-menu' && (
        <ToolsMenu
          onBack={returnToMainCamera}
          onOpenReadingTool={openReadingTool}
          onOpenAIDescription={openAIDescription}
          onOpenLocationManagement={openLocationManagement}
        />
      )}
      
      {currentScreen === 'reading-tool' && currentTool && (
        <ReadingToolScreen
          tool={currentTool}
          onBack={returnToToolsMenu}
        />
      )}
      
      {currentScreen === 'ai-description' && (
        <AIDescriptionScreen onBack={returnToToolsMenu} />
      )}
      
      {currentScreen === 'location-management' && (
        <LocationManagementScreen
          onBack={() => setCurrentScreen('tools-menu')}
          onBackToCamera={returnToMainCamera}
          onNavigateToLocation={startNavigation}
        />
      )}

      {currentScreen === 'active-navigation' && (
        <ActiveNavigationScreen
          destination={navigationDestination || undefined}
          onCancel={cancelNavigation}
        />
      )}

      {/* Global Voice Command Button */}
      <GlobalVoiceButton onCommand={handleVoiceCommand} />
    </div>
  );
}
