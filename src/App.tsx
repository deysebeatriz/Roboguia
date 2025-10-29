import { useState } from 'react';
import { MainCameraScreen } from './components/MainCameraScreen';
import { ToolsMenu } from './components/ToolsMenu';
import { ReadingToolScreen } from './components/ReadingToolScreen';
import { AIDescriptionScreen } from './components/AIDescriptionScreen';
import { LocationManagementScreen } from './components/LocationManagementScreen';
import { ActiveNavigationScreen } from './components/ActiveNavigationScreen';
import { GlobalVoiceButton } from './components/GlobalVoiceButton';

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
  };

  const returnToMainCamera = () => {
    setCurrentScreen('main-camera');
    setCurrentTool(null);
  };

  const openReadingTool = (tool: ReadingTool) => {
    setCurrentTool(tool);
    setCurrentScreen('reading-tool');
  };

  const openAIDescription = () => {
    setCurrentScreen('ai-description');
  };

  const openLocationManagement = () => {
    setCurrentScreen('location-management');
  };

  const returnToToolsMenu = () => {
    setCurrentScreen('tools-menu');
  };

  const startNavigation = (destination: { name: string; address: string; distance: string }) => {
    setNavigationDestination(destination);
    setCurrentScreen('active-navigation');
  };

  const cancelNavigation = () => {
    setNavigationDestination(null);
    setCurrentScreen('location-management');
  };

  const handleVoiceCommand = (command: string) => {
    // Process voice commands
    if (command.includes('menu') || command.includes('ferramentas')) {
      setCurrentScreen('tools-menu');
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
