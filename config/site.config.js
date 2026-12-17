/**
 * ============================================================================
 * BEVILAX — CONFIGURAÇÃO CENTRAL DO SITE
 * ============================================================================
 * Edite este arquivo para atualizar textos, links, fotos, vídeos, projetos,
 * playlist do Spotify e credenciais do Supabase sem precisar mexer no HTML.
 *
 * Caminhos relativos (ex: "assets/sona/sona-01.jpg") garantem funcionamento
 * perfeito tanto localmente quanto no GitHub Pages (mesmo em subdiretórios).
 */

export const SITE_CONFIG = {
  // --------------------------------------------------------------------------
  // 1. IDENTIDADE & SEO
  // --------------------------------------------------------------------------
  brand: {
    name: "BEVILAX",
    tagline: "Criador de Conteúdo & VRChat",
    description:
      "Espaço oficial de BEVILAX — criador de conteúdo, universo VRChat, galeria da Sona, projetos, playlist e parceria Nova Trackers.",
    footerNote: "BEVILAX — Criador de Conteúdo & VRChat.",
  },

  // --------------------------------------------------------------------------
  // 2. PÁGINA INICIAL (HERO) — Textos fáceis de editar
  // --------------------------------------------------------------------------
  hero: {
    badge: "CRIADOR DE CONTEÚDO • VRCHAT",
    title: "BEVILAX",
    subtitle:
      "Bem-vindo ao meu universo! Sou Bevilax, criador de conteúdo e apaixonado pelo VRChat.",
    featuredImage: {
      src: "assets/sona/sona-02.jpg",
      alt: "Sona de BEVILAX sob a lua noturna",
    },
    primaryCta: {
      label: "Explorar Galeria",
      href: "#galeria",
    },
    secondaryCta: {
      label: "Minhas Redes",
      href: "#redes",
    },
  },

  // --------------------------------------------------------------------------
  // 3. SOBRE MIM — Espaços editáveis (sem informações inventadas)
  // --------------------------------------------------------------------------
  about: {
    eyebrow: "01 / SOBRE MIM",
    heading: "Por Trás da Sona",
    paragraphs: [
      "Sou BEVILAX, criador de conteúdo digital com foco em experiências imersivas, estética noturna e tudo o que envolve o universo do VRChat.",
      "Este espaço reúne minha identidade visual, galeria oficial da minha Sona, projetos criativos, trilha sonora e parcerias — tudo em um só lugar para você acompanhar meu trabalho de perto.",
    ],
    image: {
      src: "assets/sona/sona-04.jpg",
      alt: "Sona de BEVILAX em ambiente noturno",
    },
    highlights: [
      {
        label: "Identidade",
        value: "Estética noturna, visual marcante e presença autêntica em cada detalhe.",
        icon: "sparkles",
      },
      {
        label: "Universo VR",
        value: "Exploração de mundos, avatares, Full-Body Tracking e vivências no VRChat.",
        icon: "compass",
      },
      {
        label: "Conteúdo",
        value: "Lives, clipes, bastidores e produções criativas nas principais plataformas.",
        icon: "gamepad",
      },
      {
        label: "Comunidade",
        value: "Conexão direta com quem acompanha e constrói esse espaço junto comigo.",
        icon: "flame",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 4. GALERIA DA SONA
  // Adicione ou remova fotos aqui. As proporções originais são preservadas.
  // --------------------------------------------------------------------------
  gallery: {
    eyebrow: "02 / GALERIA DA SONA",
    heading: "Minha Sona em Destaque",
    subtitle:
      "Passe o mouse para pausar, arraste no celular ou clique em qualquer foto para visualizar em tela cheia.",
    items: [
      {
        src: "assets/sona/sona-02.jpg",
        alt: "Sona de BEVILAX — retrato noturno com lua crescente",
        caption: "Night Skyline",
      },
      {
        src: "assets/sona/sona-05.jpg",
        alt: "Sona de BEVILAX observando a cidade iluminada à noite",
        caption: "City Overlook",
      },
      {
        src: "assets/sona/sona-03.jpg",
        alt: "Sona de BEVILAX na escada com luzes quentes",
        caption: "Warm Lights",
      },
      {
        src: "assets/sona/sona-06.jpg",
        alt: "Sona de BEVILAX na varanda com luzes da cidade",
        caption: "Neon Horizon",
      },
      {
        src: "assets/sona/sona-01.jpg",
        alt: "Sona de BEVILAX na escadaria interna",
        caption: "Midnight Stairs",
      },
      {
        src: "assets/sona/sona-04.jpg",
        alt: "Sona de BEVILAX relaxando em ambiente noturno",
        caption: "After Hours",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 5. REDES SOCIAIS
  // Para adicionar novas redes futuramente, basta incluir um novo objeto abaixo.
  // Ícones suportados: "instagram", "discord", "tiktok", "youtube", "twitch", "globe"
  // --------------------------------------------------------------------------
  socials: {
    eyebrow: "03 / REDES SOCIAIS",
    heading: "Conecte-se Comigo",
    subtitle: "Acompanhe conteúdos, lives, bastidores e nossa comunidade.",
    items: [
      {
        name: "Instagram",
        handle: "@_bevilax_",
        url: "https://www.instagram.com/_bevilax_/",
        icon: "instagram",
        accent: "#E1306C",
      },
      {
        name: "Discord",
        handle: "Servidor Oficial",
        url: "https://discord.gg/C2tGvR7FK2",
        icon: "discord",
        accent: "#5865F2",
      },
      {
        name: "TikTok",
        handle: "@_bevilax_",
        url: "https://www.tiktok.com/@_bevilax_",
        icon: "tiktok",
        accent: "#00F2EA",
      },
      {
        name: "YouTube",
        handle: "@Bevilax",
        url: "https://www.youtube.com/@Bevilax",
        icon: "youtube",
        accent: "#FF0033",
      },
      {
        name: "Twitch",
        handle: "bevilax7",
        url: "https://www.twitch.tv/bevilax7",
        icon: "twitch",
        accent: "#9146FF",
      },
      {
        name: "Jinxxy",
        handle: "Minha loja",
        url: "https://jinxxy.com/bevilax",
        icon: "jinxxy",
        accent: "#FF4FA3",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // LOJA NA JINXXY — destaque
  // Quando lançar um produto, mude "launch" para true para mostrar o selo.
  // --------------------------------------------------------------------------
  store: {
    url: "https://jinxxy.com/bevilax/1wCLS", // link do produto em destaque
    storeUrl: "https://jinxxy.com/bevilax", // link da loja inteira
    launch: true, // true = mostra o selo de lançamento
    launchLabel: "LANÇAMENTO",
    heroPill: "Novo: Nova Beast Reindeer 🦌",
    eyebrow: "NOVO NA LOJA • JINXXY",
    heading: "Nova Beast: Reindeer Season 🦌",
    text: "Pacote de inverno para a Nova Beast: textura exclusiva, chifres de rena, cauda, meias combinando e nariz animado.",
    features: ["Textura exclusiva", "Chifres + cauda", "Meias", "Nariz animado", "AudioLink"],
    price: "US$ 12,50",
    ctaLabel: "Comprar agora",
    image: "https://jinxxy-c.jinxxy-cdn.com/cdn-cgi/image/width=900,format=auto,onerror=redirect/8795765c-f80c-56a6-b078-5195752894b3/4054195337546433967/1053684302075603968.png",
    imageAlt: "Nova Beast Reindeer Season — avatar de inverno da loja BEVILAX",
  },

  // --------------------------------------------------------------------------
  // 6. DESTAQUE ESPECIAL — NOVA TRACKERS
  // --------------------------------------------------------------------------
  novaTrackers: {
    badge: "PARCERIA OFICIAL",
    title: "NOVA TRACKERS",
    subtitle: "Full-Body Tracking de alta precisão para levar sua imersão no VR a outro nível.",
    url: "https://novatrackers.com.br?bg_ref=VF7ZpayX5w",
    logoSrc: "assets/nova-trackers/logo.png",
    logoAlt: "Logo oficial da Nova Trackers",
    videoSrc: "assets/nova-trackers/promo.mp4",
    ctaLabel: "CONHECER NOVA TRACKERS",
    coupon: {
      eyebrow: "USE MEU CUPOM",
      code: "BEVILAX",
      caption: "GANHE DESCONTO UTILIZANDO MEU CÓDIGO!",
      copyButtonLabel: "COPIAR CUPOM",
      copiedLabel: "Cupom copiado!",
    },
  },

  // --------------------------------------------------------------------------
  // 7. PLAYLIST DO SPOTIFY
  // Cole aqui o link da playlist (ou de um álbum/música) do Spotify.
  // As músicas tocam direto do Spotify: o site não baixa nenhum arquivo de áudio.
  // --------------------------------------------------------------------------
  spotify: {
    playlistUrl: "https://open.spotify.com/playlist/67U9VtNqfjJ8ZEY3YZG1MP",
    title: "Playlist Oficial",
    subtitle: "BEVILAX • Ouça no Spotify",
    height: 152, // 152 = player compacto | 352 = mostra a lista de músicas
  },

  // --------------------------------------------------------------------------
  // 8. CONTADOR DE VISITANTES ÚNICOS (SUPABASE)
  // Preencha com a URL do seu projeto Supabase e a chave pública "anon".
  // NUNCA coloque a chave "service_role" aqui.
  // Veja o guia completo em README.md e supabase/schema.sql.
  // --------------------------------------------------------------------------
  visitorCounter: {
    label: "PROFILE VIEWS",
    supabaseUrl: "", // Ex: "https://seu-projeto.supabase.co"
    supabaseAnonKey: "", // Chave pública anon (nunca service_role)
    rpcRegisterFunction: "register_unique_visitor",
  },

  // --------------------------------------------------------------------------
  // 9. PROJETOS & CONTATO
  // Adicione novos projetos facilmente duplicando um bloco em "items".
  // Cada projeto aceita imagem ("image") ou vídeo ("video").
  // --------------------------------------------------------------------------
  projects: {
    eyebrow: "04 / PROJETOS",
    heading: "Projetos & Criações",
    subtitle:
      "Seleção de criações visuais, produções para VRChat e iniciativas em destaque.",
    items: [
      {
        title: "Experiências no VRChat",
        tag: "VRCHAT",
        description:
          "Produções visuais, sessões fotográficas e momentos marcantes explorando mundos e avatares em realidade virtual.",
        image: "assets/sona/sona-05.jpg",
        imagePosition: "center 52%", // Ajuste o enquadramento: 0% = topo, 100% = base
        video: "", // Opcional: "assets/projects/meu-video.mp4"
        link: "", // Opcional: URL do projeto
        linkLabel: "Ver Projeto",
      },
      {
        title: "Criação de Conteúdo",
        tag: "CONTEÚDO",
        description:
          "Lives, vídeos curtos e colaborações criativas conectando estética, música e comunidade.",
        image: "assets/sona/sona-03.jpg",
        imagePosition: "center 52%",
        video: "",
        link: "",
        linkLabel: "Explorar",
      },
    ],
  },

  contact: {
    eyebrow: "05 / CONTATO",
    heading: "Vamos Conversar?",
    description:
      "Aberto a parcerias, projetos criativos, convites e colaborações. Escolha sua plataforma preferida e fale comigo.",
    primaryAction: {
      label: "Entrar no Discord",
      url: "https://discord.gg/C2tGvR7FK2",
    },
  },
};
