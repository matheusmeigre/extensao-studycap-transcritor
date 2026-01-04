# 🎓 StudyCap - Transcrição Inteligente de Vídeos

> Extensão Chrome que captura áudio de vídeos, transcreve automaticamente e gera material de estudo personalizado usando IA.

![Chrome](https://img.shields.io/badge/Chrome-109%2B-blue)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![License](https://img.shields.io/badge/license-MIT-blue)
![Groq](https://img.shields.io/badge/Powered%20by-Groq-orange)

## ✨ Funcionalidades

- 🎤 **Captura de Áudio**: Grave áudio de qualquer aba do navegador (YouTube, Vimeo, aulas online, etc.)
- 📝 **Transcrição Automática**: Converta áudio em texto usando Whisper Large V3
- 🧠 **Material Didático com IA**: Gere resumos, conceitos-chave e questões de estudo com Llama 3.3 70B
- �� **Histórico Completo**: Acesse todas as suas transcrições anteriores a qualquer momento
- 🔒 **Privacidade Total**: Tudo roda no seu navegador, sua API Key nunca sai do seu computador
- ⚡ **Ultra Rápido**: Processamento até 18x mais rápido que OpenAI

## 📦 Instalação

### Passo 1: Baixar a Extensão

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/studycap.git

# OU baixe o ZIP
# Clique em "Code" → "Download ZIP" no GitHub
# Extraia o arquivo ZIP em uma pasta
```

### Passo 2: Carregar no Chrome

1. Abra o Google Chrome
2. Digite na barra de endereços: `chrome://extensions/`
3. Ative o **"Modo do desenvolvedor"** (canto superior direito)
4. Clique em **"Carregar sem compactação"**
5. Selecione a pasta onde você baixou a extensão
6. ✅ A extensão aparecerá na barra de ferramentas!

### Passo 3: Obter API Key Gratuita

1. Acesse: https://console.groq.com
2. Crie uma conta (gratuita, sem cartão de crédito)
3. Vá em: https://console.groq.com/keys
4. Clique em **"Create API Key"**
5. Copie a chave que começa com `gsk_`

📖 **Guia completo**: Veja [GROQ_SETUP.md](GROQ_SETUP.md) para instruções detalhadas

## 🚀 Como Usar

### 1️⃣ Configurar API Key (primeira vez)

1. Clique no ícone da extensão StudyCap
2. Cole sua API Key da Groq
3. Clique em **"Salvar Configuração"**

### 2️⃣ Gravar e Transcrever

1. Abra um vídeo no YouTube, Coursera, Udemy, etc.
2. Clique no ícone da extensão
3. Clique em **"Iniciar Gravação"**
4. ▶️ Reproduza o vídeo (o áudio ficará mudo durante a gravação - isso é normal!)
5. Aguarde o tempo desejado (recomendado: 10-20 minutos)
6. Clique em **"Parar Gravação"**
7. Aguarde o processamento (transcrição + geração de material)
8. 🎉 Pronto! Veja sua transcrição e material de estudo

### 3️⃣ Acessar Histórico

1. Clique na aba **"Histórico"** dentro da extensão
2. Visualize todas as suas transcrições anteriores
3. Expanda qualquer item para ver o conteúdo completo
4. Copie, delete ou consulte a qualquer momento

## ⏱️ Limites de Tempo de Gravação

A extensão suporta gravações de até **25MB de áudio**, o que equivale a:

| Qualidade do Áudio | Tempo Máximo |
|-------------------|--------------|
| Baixa (64 kbps) | ~52 minutos |
| Média (128 kbps) | **~26 minutos** ⭐ |
| Alta (192 kbps) | ~17 minutos |

### 💡 Recomendações Práticas

- ✅ **Ideal**: 10-15 minutos por gravação
- ✅ **Máximo seguro**: 20-25 minutos
- 🎯 **Dica**: Para vídeos longos, divida em partes e grave separadamente

**Observação**: O tempo varia conforme a qualidade do áudio. Vídeos com muita música ocupam mais espaço que narração simples.

## 🎯 Casos de Uso

- 📚 **Aulas Online**: Transcreva aulas da Udemy, Coursera, YouTube
- 🎥 **Videoaulas**: Crie resumos de qualquer vídeo educacional
- 🎙️ **Podcasts**: Converta podcasts em texto para leitura rápida
- 🌍 **Idiomas**: Transcreva vídeos em 98 idiomas diferentes
- 📖 **Estudos**: Gere material de revisão automaticamente

## 🔧 Requisitos Técnicos

- **Navegador**: Google Chrome 109 ou superior
- **API Key**: Groq (gratuita, sem cartão de crédito)
- **Internet**: Necessária para enviar áudio à API Groq
- **Permissões**: A extensão solicita acesso para capturar áudio de abas

## 📁 Estrutura do Projeto

```
studycap/
├── manifest.json          # Configuração da extensão
├── popup.html            # Interface principal (abas Capturar/Histórico)
├── popup.js              # Lógica da interface e histórico
├── background.js         # Gerenciamento de captura e APIs
├── offscreen.html        # Documento para processamento de áudio
├── offscreen.js          # Captura e conversão de áudio
├── styles.css            # Estilos da interface
├── utils.js              # Funções de integração com Groq
├── icons/                # Ícones da extensão
├── docs/                 # Documentação
│   ├── GROQ_SETUP.md    # Como obter API Key
│   ├── AUDIO_MUTING.md  # Por que o áudio fica mudo
│   └── TROUBLESHOOTING.md # Solução de problemas
└── README.md            # Este arquivo
```

## 🔐 Privacidade e Segurança

- ✅ Sua **API Key fica apenas no seu navegador** (armazenamento local)
- ✅ **Nenhum servidor intermediário**: Comunicação direta com Groq
- ✅ **Código aberto**: Você pode revisar todo o código
- ✅ **HTTPS**: Toda comunicação é criptografada
- ✅ **Sem rastreamento**: Não coletamos dados dos usuários

## ⚡ Por Que Groq?

Usamos a API da Groq ao invés de OpenAI pelos seguintes motivos:

| Recurso | Groq (Gratuito) | OpenAI (Pago) |
|---------|-----------------|---------------|
| 💰 Custo inicial | $0 | ~$5/mês |
| ⚡ Velocidade | 800 tok/s | 40-60 tok/s |
| 🎤 Whisper | Large V3 | V2/V3 |
| 🔓 Cartão necessário | Não | Sim |
| 📊 Rate Limits | 20-30 req/min | 3-5 req/min |
| 🎯 Qualidade | Excelente | Excelente |

## 🛠️ Tecnologias Utilizadas

- **Chrome Extension APIs**: Manifest V3, tabCapture, offscreen, storage
- **Web APIs**: MediaRecorder, Fetch API, FileReader
- **Groq APIs**: 
  - Whisper Large V3 (transcrição de áudio)
  - Llama 3.3 70B Versatile (geração de conteúdo)
- **Frontend**: HTML5, CSS3 (Flexbox, Grid, Animações), JavaScript ES6+

## ❓ Solução de Problemas

### O áudio do vídeo fica mudo durante a gravação

✅ **Isso é normal!** A API `chrome.tabCapture` silencia a aba durante a captura, mas o áudio está sendo gravado corretamente. Leia [AUDIO_MUTING.md](AUDIO_MUTING.md) para detalhes.

### Erro: "chrome.tabCapture.capture is not a function"

Isso foi corrigido! Certifique-se de estar usando a versão mais recente da extensão.

### Erro: "no audio track found in file"

- Certifique-se de que o vídeo estava **reproduzindo** durante a gravação
- Grave por pelo menos **10-15 segundos**
- Verifique se o vídeo realmente tem áudio

### Para mais problemas

📖 Consulte o guia completo: [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:

1. 🐛 Reportar bugs
2. 💡 Sugerir novas funcionalidades
3. 🔧 Enviar pull requests
4. 📖 Melhorar a documentação

## 📄 Licença

Este projeto está licenciado sob a [MIT License](LICENSE).

## 🌟 Roadmap

- [ ] Suporte para Firefox
- [ ] Export em PDF/Markdown
- [ ] Tradução automática
- [ ] Notas e anotações manuais
- [ ] Sincronização em nuvem (opcional)
- [ ] Resumos em diferentes formatos (flashcards, mapas mentais)

## 💬 Suporte

- 📧 Email: matheusmeigre@gmail.com
- 🐛 Issues: [GitHub Issues](https://github.com/seu-usuario/studycap/issues)

---

Feito com ❤️ para estudantes e profissionais que querem aproveitar ao máximo seus vídeos educacionais.

**⭐ Se esta extensão foi útil, considere dar uma estrela no GitHub!**