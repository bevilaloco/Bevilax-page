# BEVILAX — Site Pessoal

Site pessoal moderno, responsivo e altamente animado, desenvolvido com HTML5, CSS3 e JavaScript modular (sem necessidade de build), pronto para rodar localmente ou ser publicado diretamente no **GitHub Pages**.

---

## Estrutura do Projeto

```text
.
├── index.html                  # Estrutura principal da página
├── .nojekyll                   # Garante publicação direta no GitHub Pages
├── config/
│   └── site.config.js          # Arquivo central com textos, links, galeria, Spotify e Supabase
├── css/
│   ├── styles.css              # Tema claro/escuro, tipografia, header, footer e base
│   └── sections.css            # Hero, Spotify, Sobre, Galeria, Redes, Nova Trackers e Projetos
├── js/
│   ├── main.js                 # Inicialização e preenchimento das seções via site.config.js
│   ├── gallery.js              # Carrossel horizontal contínuo, pausa no hover, gestos e Lightbox
│   ├── spotify.js              # Player do Spotify (embed oficial, carrega sob demanda)
│   ├── counter.js              # Contador de visitantes únicos via Supabase RPC
│   ├── theme.js                # Alternador de tema, menu mobile, reveal e parallax
│   └── icons.js                # Ícones SVG das plataformas
├── assets/
│   ├── sona/                   # Fotos da Sona
│   ├── nova-trackers/          # Logo e vídeo da Nova Trackers
│   └── projects/               # Imagens/vídeos dos seus projetos
└── supabase/
    └── schema.sql              # Script SQL para criar a tabela e função segura no Supabase
```

---

## Como Editar Textos, Links e Conteúdo

Quase tudo pode ser editado em um único arquivo: `config/site.config.js`.

### 1. Substituir ou adicionar fotos da Sona
1. Coloque suas imagens na pasta `assets/sona/`.
2. Abra `config/site.config.js` e edite o array `gallery.items`:
   ```js
   {
     src: "assets/sona/minha-nova-foto.jpg",
     alt: "Descrição da foto",
     caption: "Legenda curta",
   }
   ```
3. Para trocar a foto principal da página inicial ou da seção Sobre Mim, altere `hero.featuredImage.src` e `about.image.src`.

### 2. Adicionar novas redes sociais
Em `config/site.config.js`, adicione um novo item em `socials.items`:
```js
{
  name: "Nome da Rede",
  handle: "@seuuser",
  url: "https://...",
  icon: "globe", // Opções: "instagram", "discord", "tiktok", "youtube", "twitch", "globe"
  accent: "#38bdf8",
}
```

### 3. Trocar vídeo, logo ou link da Nova Trackers
1. Substitua os arquivos em `assets/nova-trackers/logo.png` e `assets/nova-trackers/promo.mp4` (ou aponte para outros nomes em `novaTrackers` dentro de `config/site.config.js`).
2. Para alterar o link de afiliado ou o cupom, edite `novaTrackers.url` e `novaTrackers.coupon`.

### 4. Adicionar músicas ao Player (MP3 / OGG)
1. Coloque seus arquivos `.mp3` ou `.ogg` autorizados na pasta `assets/music/`.
2. Abra `config/site.config.js` e adicione as faixas em `spotify.tracks` na ordem exata em que devem tocar:
   ```js
   tracks: [
     {
       title: "Nome da Música",
       artist: "Artista",
       src: "assets/music/faixa-01.mp3",
       cover: "assets/sona/sona-02.jpg",
     },
   ],
   ```
> **Comportamento:** O player inicia na primeira faixa, toca cada música até o fim antes de avançar para a próxima (sem Shuffle e sem Repeat), inicia com volume em **25%** e salva a preferência de volume do visitante no navegador. Caso o navegador bloqueie o autoplay com áudio, o botão animado **"TOCAR MÚSICA"** é exibido.

### 5. Adicionar novos projetos
Em `config/site.config.js`, adicione um objeto em `projects.items` com `title`, `tag`, `description`, `image` (ou `video`) e `link` (opcional).

---

## Como Configurar o Contador de Visitantes Únicos (Supabase)

O contador registra visitantes únicos aproximados por navegador/dispositivo usando um identificador anônimo persistente (`localStorage`) e uma função RPC segura no Supabase com restrição `UNIQUE` no banco.

1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. No painel do Supabase, abra **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e execute.
3. Vá em **Project Settings → API** e copie:
   - **Project URL**
   - **anon public key** *(nunca use a chave `service_role` no site público)*
4. Abra `config/site.config.js` e preencha:
   ```js
   visitorCounter: {
     label: "PROFILE VIEWS",
     supabaseUrl: "https://SEU-PROJETO.supabase.co",
     supabaseAnonKey: "SUA_CHAVE_ANON_PUBLICA",
     rpcRegisterFunction: "register_unique_visitor",
   }
   ```

---

## Como Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie todos os arquivos deste projeto.
2. No repositório, acesse **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**, escolha a branch `main` e a pasta `/ (root)`.
4. Salve e aguarde alguns segundos até o link do seu site ficar ativo. Todos os caminhos do projeto são relativos e compatíveis com subdiretórios do GitHub Pages.
