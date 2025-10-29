// Utilitário centralizado para feedback de áudio/voz em todo o aplicativo

export class AudioFeedback {
  private static isSpeaking = false;
  private static audioEnabled = true;
  private static isInitialized = false;
  private static voicesLoaded = false;

  /**
   * Inicializa a Speech Synthesis API
   */
  private static initialize(): void {
    if (this.isInitialized) return;
    
    if (!('speechSynthesis' in window)) {
      console.warn('Speech Synthesis API não disponível neste navegador');
      this.audioEnabled = false;
      return;
    }

    // Carrega as vozes disponíveis
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        this.voicesLoaded = true;
      }
    };

    // Tenta carregar vozes imediatamente
    loadVoices();

    // E também escuta o evento de carregamento
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    this.isInitialized = true;
  }

  /**
   * Fala um texto usando a API de síntese de voz do navegador
   */
  static speak(text: string, options?: {
    rate?: number;
    pitch?: number;
    volume?: number;
    interrupt?: boolean;
  }): void {
    if (!this.audioEnabled) return;

    // Inicializa se necessário
    this.initialize();

    if (!('speechSynthesis' in window)) {
      return;
    }

    // Interrompe qualquer fala em andamento se solicitado
    if (options?.interrupt && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      // Pequeno delay após cancelar para evitar erros
      setTimeout(() => this.speakInternal(text, options), 100);
      return;
    }

    // Aguarda se já estiver falando (a menos que seja para interromper)
    if (window.speechSynthesis.speaking && !options?.interrupt) {
      return;
    }

    this.speakInternal(text, options);
  }

  /**
   * Método interno para executar a fala
   */
  private static speakInternal(text: string, options?: {
    rate?: number;
    pitch?: number;
    volume?: number;
  }): void {
    try {
      // Cria uma nova instância do utterance
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Tenta encontrar uma voz em português
      const voices = window.speechSynthesis.getVoices();
      const ptVoice = voices.find(voice => 
        voice.lang.startsWith('pt-BR') || voice.lang.startsWith('pt')
      );
      
      if (ptVoice) {
        utterance.voice = ptVoice;
      }
      
      utterance.lang = 'pt-BR';
      utterance.rate = options?.rate || 0.9;
      utterance.pitch = options?.pitch || 1.0;
      utterance.volume = options?.volume || 1.0;

      utterance.onstart = () => {
        this.isSpeaking = true;
      };

      utterance.onend = () => {
        this.isSpeaking = false;
      };

      utterance.onerror = (event) => {
        // Ignora erros "canceled" e "interrupted" pois são esperados
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          console.warn('Aviso na síntese de voz:', event.error);
        }
        this.isSpeaking = false;
      };

      // Resume o speechSynthesis caso esteja pausado
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.warn('Não foi possível sintetizar a voz:', error);
      this.isSpeaking = false;
    }
  }

  /**
   * Para a fala atual
   */
  static stop(): void {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (error) {
        console.warn('Erro ao parar síntese de voz:', error);
      }
      this.isSpeaking = false;
    }
  }

  /**
   * Verifica se está falando
   */
  static isCurrentlySpeaking(): boolean {
    return this.isSpeaking;
  }

  /**
   * Ativa ou desativa o áudio
   */
  static setEnabled(enabled: boolean): void {
    this.audioEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  /**
   * Verifica se o áudio está habilitado
   */
  static isEnabled(): boolean {
    return this.audioEnabled;
  }

  /**
   * Feedback sonoro para quando entrar em uma tela
   */
  static announceScreen(screenName: string, description?: string): void {
    const text = description 
      ? `${screenName}. ${description}`
      : screenName;
    this.speak(text, { interrupt: true });
  }

  /**
   * Feedback sonoro para botões e ações
   */
  static announceAction(action: string): void {
    this.speak(action);
  }

  /**
   * Feedback sonoro para erros
   */
  static announceError(error: string): void {
    this.speak(`Erro. ${error}`, { interrupt: true });
  }

  /**
   * Feedback sonoro para sucesso
   */
  static announceSuccess(message: string): void {
    this.speak(`Sucesso. ${message}`);
  }

  /**
   * Feedback sonoro para alertas importantes
   */
  static announceAlert(alert: string): void {
    this.speak(`Atenção! ${alert}`, { interrupt: true, rate: 1.0 });
  }
}
