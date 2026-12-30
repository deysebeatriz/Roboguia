# RoboGuia

Protótipo inicial (MVP) de um aplicativo web de assistência para pessoas com deficiência visual, desenvolvido em equipe no segundo semestre de 2025 e apresentado na **Inov@tech 2025**, a feira de inovações tecnológicas da Fametro.

É uma primeira versão, ainda em estágio de protótipo, para validar a ideia de ajudar na locomoção e na leitura do ambiente: detectar obstáculos, identificar placas e textos e devolver isso em feedback sonoro e tátil em tempo real, sem a leitura ser interrompida por notificações do celular — um problema comum nas soluções que a gente pesquisou.

**App publicado:** https://app-roboguia.figma.site
**Protótipo no Figma:** https://www.figma.com/design/nP2ma2pQEsNdqccba7rbab/Roboguia

## Como o projeto foi feito

1. Revisão bibliográfica sobre tecnologias assistivas, leitura automática de texto e visão computacional
2. Desenvolvimento do aplicativo web, com APIs de sensores do smartphone (acelerômetro, giroscópio e câmera) e integração com navegação e OCR
3. Algoritmos para detecção de obstáculos e leitura de textos, com alertas sonoros e vibrações contínuas em segundo plano
4. Testes com usuários em ambientes simulados e reais

Nos testes preliminares, o sistema detectou obstáculos e leu textos em tempo real, inclusive com iluminação irregular. As limitações que observamos foram o desempenho em ambientes com baixo contraste e a dependência da qualidade da câmera do aparelho.

O projeto se conecta aos ODS 10 e 11 da ONU (redução das desigualdades e cidades acessíveis).

## Tecnologias

- React + TypeScript (Vite)
- Figma (prototipação)
- Conceitos de visão computacional e OCR

## Rodando localmente

```bash
npm i
npm run dev
```

## Equipe

Projeto em equipe, com orientação dos professores Renan Assunção Chaves e Marcos Antônio Soares Maia.
