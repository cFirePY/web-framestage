import type { Lang } from '../types/studio';

export interface CopyDict {
  nav: {
    studio: string;
    pricing: string;
    activate: string;
    proActive: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    recordBtn: string;
    stopRecordBtn: string;
    importBtn: string;
    demoBtn: string;
    micLabel: string;
    localNote: string;
    mobileImportHint: string;
  };
  studio: {
    play: string;
    pause: string;
    addZoom: string;
    addCallout: string;
    exportVideo: string;
    exportPng: string;
    saveProject: string;
    loadProject: string;
    clickCanvasHint: string;
    tabs: {
      stage: string;
      zooms: string;
      captions: string;
      export: string;
    };
    background: string;
    aspectRatio: string;
    windowFrame: string;
    padding: string;
    roundness: string;
    shadow: string;
    spotlight: string;
    speed: string;
    trimRange: string;
    zoomListEmpty: string;
    calloutListEmpty: string;
    quality: string;
    proLockedHint: string;
    exporting: string;
    exportedOk: string;
  };
  pricing: {
    eyebrow: string;
    title: string;
    subtitle: string;
    freeTitle: string;
    freePrice: string;
    freeSub: string;
    freeFeatures: string[];
    freeCta: string;
    monthlyLabel: string;
    annualLabel: string;
    lifetimeLabel: string;
    perMonth: string;
    perYear: string;
    oneTime: string;
    bestValue: string;
    proFeatures: string[];
    buyBtn: string;
    comingSoonBtn: string;
    haveKeyBtn: string;
    morNote: string;
  };
  license: {
    title: string;
    subtitle: string;
    placeholder: string;
    activateBtn: string;
    deactivateBtn: string;
    activeMsg: string;
    closeBtn: string;
  };
  footer: {
    privacy: string;
    terms: string;
    refunds: string;
    shop: string;
    morLine: string;
    nonAffiliation: string;
  };
}

export const COPY: Record<Lang, CopyDict> = {
  en: {
    nav: {
      studio: 'Studio',
      pricing: 'Pricing',
      activate: 'Activate key',
      proActive: 'Pro Active',
    },
    hero: {
      badge: '100% local in your browser · No account required',
      title: 'Turn raw screen recordings into crisp product demos in seconds.',
      subtitle:
        'Record your screen or drop any video clip, add smooth spring-eased zoom keyframes, polished window frames and captions, then export straight from your computer.',
      recordBtn: 'Record screen',
      stopRecordBtn: 'Stop recording',
      importBtn: 'Import video',
      demoBtn: 'Interactive demo',
      micLabel: 'Mic',
      localNote: 'Your video never leaves your computer. Zero cloud uploads.',
      mobileImportHint: 'On mobile, record your screen with your phone and import the clip from your gallery.',
    },
    studio: {
      play: 'Play',
      pause: 'Pause',
      addZoom: '+ Zoom here',
      addCallout: '+ Caption',
      exportVideo: 'Export video',
      exportPng: 'PNG frame',
      saveProject: 'Save .fstage',
      loadProject: 'Open .fstage',
      clickCanvasHint: 'Click anywhere on the preview to set the active zoom focal point.',
      tabs: {
        stage: 'Stage',
        zooms: 'Zooms',
        captions: 'Captions',
        export: 'Export',
      },
      background: 'Background',
      aspectRatio: 'Aspect ratio',
      windowFrame: 'Window frame',
      padding: 'Padding',
      roundness: 'Corner radius',
      shadow: 'Shadow depth',
      spotlight: 'Zoom entry ring',
      speed: 'Playback speed',
      trimRange: 'Trim clip (start / end)',
      zoomListEmpty: 'No zoom keyframes yet. Click "+ Zoom here" to highlight a detail.',
      calloutListEmpty: 'No captions yet. Add a short title or step label.',
      quality: 'Export resolution',
      proLockedHint: 'Pro unlocks 1080p/4K, watermark-free exports, 9:16 & 1:1 formats, and all studio backgrounds.',
      exporting: 'Rendering locally...',
      exportedOk: 'Export complete — saved to your downloads.',
    },
    pricing: {
      eyebrow: 'Simple pricing · No account needed',
      title: 'Free forever for quick clips. Pro for studio exports.',
      subtitle: 'Pay once or subscribe via Dodo Payments. 14-day refund guarantee on every purchase.',
      freeTitle: 'Free',
      freePrice: '$0',
      freeSub: 'Unlimited local clips',
      freeFeatures: [
        'Unlimited screen recordings and video imports',
        'Smooth zoom keyframes and trim controls',
        '720p HD local video export (subtle corner badge)',
        'PNG poster frame snapshots',
        '16:9 and 4:3 layouts · No account required',
      ],
      freeCta: 'Open Studio',
      monthlyLabel: 'Pro Monthly',
      annualLabel: 'Pro Yearly',
      lifetimeLabel: 'Pro Lifetime',
      perMonth: '/ month',
      perYear: '/ year',
      oneTime: 'one-time',
      bestValue: 'Best value',
      proFeatures: [
        '1080p Full HD and 4K crisp local exports',
        'No watermark or corner badge',
        '9:16 (vertical) and 1:1 (square) aspect ratios',
        'All mesh backgrounds & custom brand colors',
        'Save & reopen .fstage project files',
        'One license key for up to 3 browsers',
      ],
      buyBtn: 'Get Pro',
      comingSoonBtn: 'Online checkout opens soon',
      haveKeyBtn: 'Already bought? Paste your license key',
      morNote:
        'Payments, invoices and local taxes are handled by Dodo Payments (our Merchant of Record). 14-day refund policy.',
    },
    license: {
      title: 'Activate FrameStage Pro',
      subtitle: 'Paste the license key emailed to you after purchase to unlock all Pro features on this browser.',
      placeholder: 'FSTA-XXXX-XXXX-XXXX',
      activateBtn: 'Activate',
      deactivateBtn: 'Remove key from this browser',
      activeMsg: 'FrameStage Pro is active on this browser.',
      closeBtn: 'Close',
    },
    footer: {
      privacy: 'Privacy',
      terms: 'Terms',
      refunds: 'Refunds (14 days)',
      shop: 'cFire Shop',
      morLine: 'Sold by Cristian Carreño (cFire Innovations · Asunción, Paraguay). Merchant of Record: Dodo Payments.',
      nonAffiliation:
        'FrameStage is an independent studio tool by cFire Innovations and is not affiliated with Apple, Google, Chrome, YouTube, LinkedIn, or Meta.',
    },
  },
  es: {
    nav: {
      studio: 'Estudio',
      pricing: 'Precios',
      activate: 'Activar clave',
      proActive: 'Pro Activo',
    },
    hero: {
      badge: '100 % local en tu navegador · Sin cuenta',
      title: 'Convertí grabaciones de pantalla en demos prolijos en segundos.',
      subtitle:
        'Grabá tu pantalla o arrastrá cualquier video, agregá zooms suaves, marcos de ventana y subtítulos cortos, y exportá directo desde tu compu.',
      recordBtn: 'Grabar pantalla',
      stopRecordBtn: 'Detener grabación',
      importBtn: 'Importar video',
      demoBtn: 'Probar demo',
      micLabel: 'Micrófono',
      localNote: 'Tu video nunca sale de tu computadora. Cero subidas a la nube.',
      mobileImportHint: 'En celular, grabá tu pantalla con el teléfono e importá el video desde tu galería.',
    },
    studio: {
      play: 'Reproducir',
      pause: 'Pausar',
      addZoom: '+ Zoom acá',
      addCallout: '+ Texto',
      exportVideo: 'Exportar video',
      exportPng: 'Foto PNG',
      saveProject: 'Guardar .fstage',
      loadProject: 'Abrir .fstage',
      clickCanvasHint: 'Tocá cualquier punto de la vista previa para apuntar el zoom activo.',
      tabs: {
        stage: 'Escena',
        zooms: 'Zooms',
        captions: 'Textos',
        export: 'Exportar',
      },
      background: 'Fondo',
      aspectRatio: 'Proporción',
      windowFrame: 'Marco de ventana',
      padding: 'Margen',
      roundness: 'Bordes redondeados',
      shadow: 'Sombra',
      spotlight: 'Aro de enfoque al entrar',
      speed: 'Velocidad',
      trimRange: 'Recorte (inicio / fin)',
      zoomListEmpty: 'Todavía no hay zooms. Tocá "+ Zoom acá" para destacar un detalle.',
      calloutListEmpty: 'Todavía no hay textos. Agregá un título corto o paso.',
      quality: 'Resolución de salida',
      proLockedHint: 'Pro desbloquea 1080p/4K, exportación sin marca de agua, formatos 9:16 y 1:1 y todos los fondos.',
      exporting: 'Renderizando en tu compu...',
      exportedOk: 'Exportación lista — guardada en tus descargas.',
    },
    pricing: {
      eyebrow: 'Precios claros · Sin cuenta',
      title: 'Gratis para siempre en clips rápidos. Pro para calidad de estudio.',
      subtitle: 'Pagá una vez o suscribite con Dodo Payments. Garantía de reembolso de 14 días en todas las compras.',
      freeTitle: 'Gratis',
      freePrice: 'US$ 0',
      freeSub: 'Clips locales sin límite',
      freeFeatures: [
        'Grabaciones de pantalla e importaciones ilimitadas',
        'Zooms suaves y recorte en línea de tiempo',
        'Exportación local en 720p HD (sello sutil en esquina)',
        'Capturas de portada en PNG',
        'Formatos 16:9 y 4:3 · Sin cuenta',
      ],
      freeCta: 'Abrir Estudio',
      monthlyLabel: 'Pro Mensual',
      annualLabel: 'Pro Anual',
      lifetimeLabel: 'Pro de por vida',
      perMonth: '/ mes',
      perYear: '/ año',
      oneTime: 'pago único',
      bestValue: 'Más elegido',
      proFeatures: [
        'Exportación local nítida en 1080p Full HD y 4K',
        'Sin marca de agua ni sello en esquina',
        'Formatos 9:16 (vertical) y 1:1 (cuadrado)',
        'Todos los fondos degradados y color propio',
        'Guardar y volver a abrir proyectos .fstage',
        'Una clave para hasta 3 navegadores',
      ],
      buyBtn: 'Elegir Pro',
      comingSoonBtn: 'El pago online abre pronto',
      haveKeyBtn: '¿Ya compraste? Pegá tu clave de licencia',
      morNote:
        'Los cobros, recibos e impuestos locales los gestiona Dodo Payments (nuestro Merchant of Record). Reembolso de 14 días.',
    },
    license: {
      title: 'Activar FrameStage Pro',
      subtitle: 'Pegá la clave de licencia que recibiste por email para desbloquear todas las funciones Pro en este navegador.',
      placeholder: 'FSTA-XXXX-XXXX-XXXX',
      activateBtn: 'Activar',
      deactivateBtn: 'Quitar clave de este navegador',
      activeMsg: 'FrameStage Pro está activo en este navegador.',
      closeBtn: 'Cerrar',
    },
    footer: {
      privacy: 'Privacidad',
      terms: 'Términos',
      refunds: 'Reembolsos (14 días)',
      shop: 'Tienda cFire',
      morLine: 'Desarrollado por Cristian Carreño (cFire Innovations · Asunción, Paraguay). Merchant of Record: Dodo Payments.',
      nonAffiliation:
        'FrameStage es una herramienta independiente de cFire Innovations y no está afiliada a Apple, Google, Chrome, YouTube, LinkedIn ni Meta.',
    },
  },
  pt: {
    nav: {
      studio: 'Estúdio',
      pricing: 'Preços',
      activate: 'Ativar chave',
      proActive: 'Pro Ativo',
    },
    hero: {
      badge: '100% local no navegador · Sem conta',
      title: 'Transforme gravações de tela em demos nítidos em segundos.',
      subtitle:
        'Grave sua tela ou solte qualquer vídeo, adicione zooms suaves, molduras de janela e legendas curtas e exporte direto do seu computador.',
      recordBtn: 'Gravar tela',
      stopRecordBtn: 'Parar gravação',
      importBtn: 'Importar vídeo',
      demoBtn: 'Testar demo',
      micLabel: 'Microfone',
      localNote: 'Seu vídeo nunca sai do seu computador. Zero envios para a nuvem.',
      mobileImportHint: 'No celular, grave a tela pelo aparelho e importe o vídeo da sua galeria.',
    },
    studio: {
      play: 'Reproduzir',
      pause: 'Pausar',
      addZoom: '+ Zoom aqui',
      addCallout: '+ Legenda',
      exportVideo: 'Exportar vídeo',
      exportPng: 'Foto PNG',
      saveProject: 'Salvar .fstage',
      loadProject: 'Abrir .fstage',
      clickCanvasHint: 'Clique em qualquer ponto da prévia para definir o foco do zoom ativo.',
      tabs: {
        stage: 'Palco',
        zooms: 'Zooms',
        captions: 'Legendas',
        export: 'Exportar',
      },
      background: 'Fundo',
      aspectRatio: 'Proporção',
      windowFrame: 'Moldura',
      padding: 'Margem',
      roundness: 'Bordas arredondadas',
      shadow: 'Sombra',
      spotlight: 'Anel de foco ao entrar',
      speed: 'Velocidade',
      trimRange: 'Corte (início / fim)',
      zoomListEmpty: 'Nenhum zoom ainda. Clique em "+ Zoom aqui" para destacar um detalhe.',
      calloutListEmpty: 'Nenhuma legenda ainda. Adicione um título curto.',
      quality: 'Resolução de saída',
      proLockedHint: 'O Pro libera 1080p/4K, exportação sem marca d’água, formatos 9:16 e 1:1 e todos os fundos.',
      exporting: 'Renderizando localmente...',
      exportedOk: 'Exportação concluída — salva nos seus downloads.',
    },
    pricing: {
      eyebrow: 'Preços simples · Sem conta',
      title: 'Grátis para sempre em clipes rápidos. Pro para qualidade de estúdio.',
      subtitle: 'Pague uma vez ou assine via Dodo Payments. Garantia de reembolso de 14 dias em qualquer compra.',
      freeTitle: 'Grátis',
      freePrice: 'US$ 0',
      freeSub: 'Clipes locais ilimitados',
      freeFeatures: [
        'Gravações de tela e importações ilimitadas',
        'Zooms suaves e corte na linha do tempo',
        'Exportação local em 720p HD (selo sutil no canto)',
        'Capturas de capa em PNG',
        'Formatos 16:9 e 4:3 · Sem conta',
      ],
      freeCta: 'Abrir Estúdio',
      monthlyLabel: 'Pro Mensal',
      annualLabel: 'Pro Anual',
      lifetimeLabel: 'Pro Vitalício',
      perMonth: '/ mês',
      perYear: '/ ano',
      oneTime: 'pagamento único',
      bestValue: 'Mais escolhido',
      proFeatures: [
        'Exportação local nítida em 1080p Full HD e 4K',
        'Sem marca d’água nem selo no canto',
        'Formatos 9:16 (vertical) e 1:1 (quadrado)',
        'Todos os fundos gradientes e cor personalizada',
        'Salvar e reabrir projetos .fstage',
        'Uma chave para até 3 navegadores',
      ],
      buyBtn: 'Escolher Pro',
      comingSoonBtn: 'Pagamento online abre em breve',
      haveKeyBtn: 'Já comprou? Cole sua chave de licença',
      morNote:
        'Pagamentos, recibos e impostos locais são processados pela Dodo Payments (nosso Merchant of Record). Reembolso em 14 dias.',
    },
    license: {
      title: 'Ativar FrameStage Pro',
      subtitle: 'Cole a chave de licença enviada por e-mail para liberar todos os recursos Pro neste navegador.',
      placeholder: 'FSTA-XXXX-XXXX-XXXX',
      activateBtn: 'Ativar',
      deactivateBtn: 'Remover chave deste navegador',
      activeMsg: 'FrameStage Pro está ativo neste navegador.',
      closeBtn: 'Fechar',
    },
    footer: {
      privacy: 'Privacidade',
      terms: 'Termos',
      refunds: 'Reembolsos (14 dias)',
      shop: 'Loja cFire',
      morLine: 'Desenvolvido por Cristian Carreño (cFire Innovations · Assunção, Paraguai). Merchant of Record: Dodo Payments.',
      nonAffiliation:
        'FrameStage é uma ferramenta independente da cFire Innovations e não é afiliada à Apple, Google, Chrome, YouTube, LinkedIn ou Meta.',
    },
  },
};
