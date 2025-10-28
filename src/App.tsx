import { useState } from 'react';
import { MainCameraScreen } from './components/MainCameraScreen';
import { ToolsMenu } from './components/ToolsMenu';
import { ReadingToolScreen } from './components/ReadingToolScreen';
import { AIDescriptionScreen } from './components/AIDescriptionScreen';
import { LocationManagementScreen } from './components/LocationManagementScreen';

type Screen = 'main-camera' | 'tools-menu' | 'reading-tool' | 'ai-description' | 'location-management';
type ReadingTool = 'quick-text' | 'full-document' | 'money' | 'package';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('main-camera');
  const [currentTool, setCurrentTool] = useState<ReadingTool | null>(null);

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
        />
      )}
    </div>
  );
}
