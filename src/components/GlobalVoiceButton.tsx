import { useState, useEffect } from 'react';
import { Mic } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { ICON_SIZES } from './DesignSystem';

interface GlobalVoiceButtonProps {
  onCommand?: (command: string) => void;
}

export function GlobalVoiceButton({ onCommand }: GlobalVoiceButtonProps) {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.lang = 'pt-BR';
      recognitionInstance.interimResults = false;
      recognitionInstance.maxAlternatives = 1;

      recognitionInstance.onstart = () => {
        setIsListening(true);
        
        // Para qualquer síntese de voz ativa antes de mostrar o toast
        if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
          window.speechSynthesis.cancel();
        }
        
        toast.info('🎤 Ouvindo...', {
          description: 'Diga um comando',
          duration: 2000,
        });
        
        if ('vibrate' in navigator) {
          navigator.vibrate(50);
        }
      };

      recognitionInstance.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        console.log('Comando detectado:', transcript);
        
        if (onCommand) {
          onCommand(transcript);
        }
        
        // Usa toast sem síntese de voz para evitar conflitos
        toast.success('✅ Comando recebido', {
          description: `"${transcript}"`,
          duration: 2000,
        });
      };

      recognitionInstance.onerror = (event: any) => {
        console.error('Erro no reconhecimento:', event.error);
        setIsListening(false);
        
        if (event.error === 'no-speech') {
          toast.warning('⚠️ Nenhum comando detectado', {
            description: 'Tente novamente',
            duration: 2000,
          });
        } else if (event.error === 'not-allowed') {
          toast.error('🎤 Permissão de microfone negada', {
            description: 'Permita o acesso ao microfone nas configurações',
            duration: 4000,
          });
        } else if (event.error === 'aborted') {
          // Ignorar erros de cancelamento silencioso
          return;
        } else {
          toast.error('❌ Erro ao ouvir', {
            description: 'Tente novamente',
            duration: 2000,
          });
        }
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }
  }, [onCommand]);

  const handleClick = async () => {
    if (!recognition) {
      toast.error('❌ Reconhecimento de voz indisponível', {
        description: 'Seu navegador não suporta esta funcionalidade',
        duration: 3000,
      });
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      // Tentar verificar permissão antes de iniciar
      try {
        if ('permissions' in navigator) {
          const permissionStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
          
          if (permissionStatus.state === 'denied') {
            toast.error('🎤 Permissão de microfone negada', {
              description: 'Permita o acesso ao microfone nas configurações do navegador',
              duration: 5000,
            });
            return;
          }
        }
        
        recognition.start();
      } catch (error: any) {
        console.error('Erro ao iniciar reconhecimento:', error);
        
        // Tratamento específico para erro de permissão
        if (error.name === 'NotAllowedError' || error.message?.includes('not-allowed')) {
          toast.error('🎤 Permissão de microfone necessária', {
            description: 'Permita o acesso ao microfone quando solicitado',
            duration: 5000,
          });
        } else {
          toast.error('❌ Erro ao ativar microfone', {
            description: 'Verifique as permissões do navegador',
            duration: 3000,
          });
        }
      }
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`
        fixed bottom-24 right-8 z-50
        w-16 h-16 rounded-full
        flex items-center justify-center
        border-4 border-white shadow-2xl
        transition-all duration-300
        ${isListening 
          ? 'bg-green-500 animate-pulse scale-110' 
          : 'bg-blue-600 hover:bg-blue-500 active:scale-95'
        }
      `}
      title={isListening ? 'Ouvindo comando...' : 'Ativar comando de voz'}
      aria-label={isListening ? 'Ouvindo comando' : 'Ativar comando de voz'}
    >
      <Mic size={ICON_SIZES.lg} className="text-white" />
    </button>
  );
}
