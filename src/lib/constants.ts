export const SITE = {
  brand: 'Takeia',
  slogan: 'Vídeos com IA para comunicar, treinar e vender.',
  // Número de WhatsApp no formato internacional, sem + ou espaços.
  whatsappNumber: '5547988695218',
  whatsappMessage: 'Olá! Vim pelo site da Takeia e quero uma proposta de vídeos com IA.',
  email: 'contato@estudiotakeia.com.br',
};

export const whatsappLink = `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
  SITE.whatsappMessage
)}`;

/** Link do WhatsApp com uma mensagem montada (usado pelo formulário quando não há banco). */
export function whatsappWith(text: string) {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/** Toda chamada principal do site leva para cá: o formulário e o WhatsApp ficam lado a lado. */
export const CONTACT_ANCHOR = '#contato';

export const NAV_LINKS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Formatos', href: '#formatos' },
  { label: 'Trabalhos', href: '#trabalhos' },
  { label: 'Bastidores', href: '#bastidores' },
  { label: 'Quem dirige', href: '#equipe' },
  { label: 'Contratar', href: '#contratar' },
  { label: 'Contato', href: '#contato' },
] as const;

// Clientes mostrados na faixa logo abaixo do topo. `logo` aponta para /public;
// `height` equilibra o peso visual de cada marca (os arquivos têm respiros diferentes).
export const PARTNERS = [
  {
    name: 'Marvee',
    href: 'https://marvee.com.br/',
    logo: ['/parceiros/marvee-simbolo.svg', '/parceiros/marvee-tipo.svg'],
    height: 'h-8',
  },
  { name: 'Consolida', href: 'https://oconsolida.com/', logo: ['/parceiros/consolida.svg'], height: 'h-[18px]' },
  { name: 'Emiteaí', href: 'https://emiteai.com.br/', logo: ['/parceiros/emiteai.svg'], height: 'h-6' },
  { name: 'HubVinte01', href: 'https://www.instagram.com/hubvinte01/', logo: [], height: 'h-6' },
  // O logo da Fina Flor é um manuscrito: sem arquivo, o nome entra na serifa itálica do site.
  { name: 'Fina Flor', href: 'https://www.instagram.com/finaflordecore/', logo: [], height: 'h-6', script: true },
] as const;

export const SERVICES = [
  { title: 'Redes sociais' },
  { title: 'LinkedIn e posicionamento' },
  { title: 'Treinamentos corporativos' },
  { title: 'Institucional e campanhas' },
  { title: 'Avatares e narração com IA' },
  { title: 'Produção recorrente' },
] as const;

/** Fim da seção Formatos: o que também sai do mesmo roteiro, cada item leva aonde ele aparece no site. */
export const ALSO_MADE = [
  { title: 'Institucional e campanhas', where: 'Trabalhos', href: '#trabalhos' },
  { title: 'Avatares e narração com IA', where: 'Quem dirige', href: '#equipe' },
  { title: 'Comunicação interna', where: 'Contato', href: '#contato' },
  { title: 'Produção recorrente', where: 'Contratar', href: '#contratar' },
] as const;

/** O mesmo roteiro em três formatos. Os vídeos ficam em /public/videos. */
export const FORMAT_SCRIPT =
  'Esta mensagem tem um roteiro só. Muda o formato, o canal e o jeito de falar, mas a ideia continua a mesma.';

export const FORMAT_DEMOS = [
  {
    id: 'reels',
    label: 'Reels e TikTok',
    ratio: '9:16',
    aspect: 'aspect-[9/16]',
    width: 'w-[240px] sm:w-[280px]',
    src: '/videos/demo-reels.mp4',
    notes: [
      ['Canal', 'Instagram, TikTok, Shorts'],
      ['Ritmo', 'Rápido, gestos animados e legenda'],
      ['Cenário', 'Café na hora dourada'],
      ['Voz', 'Feminina, enérgica'],
    ],
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    ratio: '1:1',
    aspect: 'aspect-square',
    width: 'w-[300px] sm:w-[380px]',
    src: '/videos/demo-linkedin.mp4',
    notes: [
      ['Canal', 'LinkedIn, site, e-mail'],
      ['Ritmo', 'Calmo, tom de especialista'],
      ['Cenário', 'Escritório ao entardecer'],
      ['Voz', 'Masculina, articulada'],
    ],
  },
  {
    id: 'treinamento',
    label: 'Treinamento',
    ratio: '16:9',
    aspect: 'aspect-video',
    width: 'w-full max-w-[560px]',
    src: '/videos/demo-treinamento.mp4',
    notes: [
      ['Canal', 'Plataforma de cursos, TV, reunião'],
      ['Ritmo', 'Didático, contando nos dedos'],
      ['Cenário', 'Sala de treinamento'],
      ['Voz', 'Masculina, grave'],
    ],
  },
] as const;

/** Demonstrações feitas pela Takeia. Cenas geradas com IA, sem banco de imagens. */
export const WORKS = [
  {
    title: 'Abertura institucional',
    category: 'Institucional',
    goal: 'Abrir a apresentação de uma empresa com cara de cinema.',
    specs: ['21:9', '5 s', 'Gerado a partir de texto'],
    src: '/videos/estudio.mp4',
  },
  {
    title: 'Lançamento de produto',
    category: 'Campanha',
    goal: 'Mostrar um produto sem estúdio, sem fotógrafo e sem câmera.',
    specs: ['16:9', '5 s', 'Gerado a partir de texto'],
    src: '/videos/lancamento.mp4',
  },
  {
    title: 'Cena para Reels',
    category: 'Redes sociais',
    goal: 'Uma cena de bastidor para abrir um Reels, sem ninguém gravar.',
    specs: ['9:16', '5 s', 'Gerado a partir de texto'],
    src: '/videos/reels-cafe.mp4',
  },
] as const;

export const STEPS = [
  {
    number: '01',
    title: 'Diagnóstico',
    by: 'Gente',
    description:
      'Conversamos sobre o seu objetivo, o público e os canais. Daí saem o formato, o tom e a frequência dos vídeos.',
    tools: [],
  },
  {
    number: '02',
    title: 'Roteiro',
    by: 'Gente',
    description:
      'Escrevemos o roteiro com gancho, história e chamada para ação. Você aprova antes de produzirmos qualquer coisa.',
    tools: [],
  },
  {
    number: '03',
    title: 'Produção',
    by: 'IA + revisão',
    description:
      'Geramos avatar, voz, cenas e legendas com IA. Alguém da equipe revisa cada etapa antes de seguir.',
    tools: ['HeyGen', 'Google Veo', 'Runway', 'ElevenLabs'],
  },
  {
    number: '04',
    title: 'Entrega e ajustes',
    by: 'IA + revisão',
    description:
      'Você recebe os vídeos no formato de cada canal, prontos para publicar. Se precisar mudar algo, a gente ajusta.',
    tools: ['Premiere Pro', 'DaVinci Resolve', 'OpusClip', 'CapCut'],
  },
] as const;

export const STATS = [
  { value: '+200', label: 'Vídeos entregues' },
  { value: '48h', label: 'Prazo comum depois do roteiro aprovado' },
  { value: '5x', label: 'Mais rápido que uma produção tradicional' },
  { value: '1', label: 'Vídeo piloto para testar antes do pacote' },
] as const;

// Ferramentas por etapa da produção. Evite números que mudam rápido (versões,
// quantidade de idiomas ou avatares): esse mercado muda todo mês.
export const TOOL_CATEGORIES = [
  {
    icon: 'UserRound',
    title: 'Avatares e apresentadores',
    lead: 'Uma pessoa falando para a câmera a partir do roteiro, sem precisar gravar.',
    tools: [
      { name: 'HeyGen', use: 'Avatares realistas e gêmeo digital do próprio cliente.' },
      { name: 'Synthesia', use: 'Padrão corporativo para treinamento e comunicação interna.' },
      { name: 'Colossyan', use: 'Diálogos entre avatares e vídeos em formato de curso.' },
      { name: 'Captions', use: 'Apresentador vertical, no ritmo de Reels e TikTok.' },
    ],
  },
  {
    icon: 'Clapperboard',
    title: 'Cenas cinematográficas',
    lead: 'Comerciais, B-roll e cenas inteiras criadas a partir de texto ou imagem.',
    tools: [
      { name: 'Google Veo', use: 'Imagem muito realista, já com áudio e diálogo.' },
      { name: 'OpenAI Sora', use: 'Física convincente e cenas que contam uma história.' },
      { name: 'Kling', use: 'Movimento humano natural por um preço bom.' },
      { name: 'Runway', use: 'Mesmo personagem entre cenas e edição por comando de texto.' },
      { name: 'Luma', use: 'Imagem em HDR com cara de comercial.' },
    ],
  },
  {
    icon: 'AudioLines',
    title: 'Voz, dublagem e trilha',
    lead: 'Locução, outros idiomas e música original.',
    tools: [
      { name: 'ElevenLabs', use: 'Locução, clonagem de voz e dublagem.' },
      { name: 'HeyGen Translate', use: 'Dubla com a voz do apresentador e ajusta a boca.' },
      { name: 'Suno', use: 'Trilha musical original para cada peça.' },
      { name: 'Adobe Podcast', use: 'Áudio gravado no celular com som de estúdio.' },
    ],
  },
  {
    icon: 'SlidersHorizontal',
    title: 'Edição e finalização',
    lead: 'A IA adianta o trabalho e o editor finaliza.',
    tools: [
      { name: 'Premiere Pro + Firefly', use: 'Estende clipes, encontra cenas e gera legendas.' },
      { name: 'DaVinci Resolve', use: 'Cor, isolamento de voz e reenquadramento.' },
      { name: 'Descript', use: 'Edição pela transcrição, sem vícios de linguagem.' },
      { name: 'Topaz Video AI', use: 'Upscale para 4K, estabilização e câmera lenta.' },
    ],
  },
  {
    icon: 'Scissors',
    title: 'Cortes para redes',
    lead: 'Um vídeo longo vira vários curtos.',
    tools: [
      { name: 'OpusClip', use: 'Encontra os melhores trechos de lives e podcasts.' },
      { name: 'Submagic', use: 'Legendas animadas e B-roll automático.' },
      { name: 'CapCut', use: 'Ajustes rápidos no formato de cada rede.' },
    ],
  },
] as const;

export const TOOL_COMBOS = [
  { goal: 'Treinamento e comunicação interna', stack: ['Synthesia', 'HeyGen', 'ElevenLabs'] },
  { goal: 'Você falando, sem precisar gravar', stack: ['HeyGen', 'ElevenLabs'] },
  { goal: 'Comercial com cara de cinema', stack: ['Google Veo', 'Runway', 'Topaz Video AI'] },
  { goal: 'Muitos vídeos para Reels e TikTok', stack: ['Captions', 'OpusClip', 'CapCut'] },
  { goal: 'O mesmo vídeo em outros idiomas', stack: ['HeyGen Translate', 'ElevenLabs'] },
] as const;

export const TEAM = [
  {
    name: 'Leandro Alcantara',
    initials: 'LA',
    role: 'Direção, IA e automação',
    video: '/videos/apresentacao-leandro.mp4',
    poster: '/videos/apresentacao-leandro.jpg',
    bio: 'Cuida de como o vídeo é feito: escolhe as ferramentas, monta o fluxo de produção e automatiza o que dá para automatizar.',
    skills: [
      'Inteligência artificial aplicada',
      'Automação de processos',
      'Direção e produção de vídeo com IA',
      'Avatares, vozes e fluxos de produção',
    ],
  },
  {
    name: 'Sophia Lauschner',
    initials: 'SL',
    role: 'Direção criativa e marketing com IA',
    video: '/videos/apresentacao-sophia.mp4',
    poster: '/videos/apresentacao-sophia.jpg',
    bio: 'Cuida do que o vídeo diz e de como ele aparece: a mensagem, o roteiro e a cara da sua marca em cada canal.',
    skills: [
      'Estratégia de marketing e conteúdo',
      'Direção de arte e identidade visual',
      'Roteiro e texto para redes',
      'Planejamento de campanhas',
    ],
  },
] as const;

export const HIRE_PATHS = [
  {
    name: 'Vídeo piloto',
    tag: 'Para começar',
    description: 'Um vídeo para você ver o formato, o tom e o visual antes de fechar qualquer pacote.',
    features: ['1 vídeo', 'Roteiro', 'Avatar e voz com IA', 'Legendas', '1 formato de entrega'],
    cta: 'Pedir um piloto',
  },
  {
    name: 'Produção recorrente',
    tag: 'Para quem precisa de vídeo todo mês',
    description: 'Um pacote mensal montado a partir do seu calendário, dos seus canais e do volume que faz sentido.',
    features: [
      'Vídeos novos todo mês',
      'Formatos para cada canal',
      'Avatares, cenas e motion graphics',
      'Calendário de conteúdo',
      'Revisões incluídas',
    ],
    cta: 'Pedir proposta',
  },
] as const;

export const FAQ_ITEMS = [
  {
    question: 'O que é um vídeo piloto?',
    answer:
      'É o primeiro vídeo, feito para você ver o formato, o tom e o visual antes de fechar um pacote. Um jeito de testar a Takeia sem arriscar muito.',
  },
  {
    question: 'Os avatares e as vozes são em português?',
    answer:
      'Sim. Usamos avatares e vozes em português do Brasil, escolhidos para combinar com o seu público.',
  },
  {
    question: 'Quanto tempo leva para um vídeo ficar pronto?',
    answer:
      'Depois que o roteiro é aprovado, de 48 a 72 horas. Depende da complexidade do vídeo e de quantas revisões forem necessárias.',
  },
  {
    question: 'Vocês adaptam o vídeo para cada rede?',
    answer:
      'Sim. A partir do mesmo conteúdo, ajustamos proporção, legenda e gancho para Instagram, TikTok, Facebook, YouTube Shorts e LinkedIn.',
  },
  {
    question: 'Como funciona o orçamento?',
    answer:
      'O preço depende do volume, dos formatos e da frequência. Peça uma proposta pelo formulário ou pelo WhatsApp e fazemos o diagnóstico de graça.',
  },
] as const;
