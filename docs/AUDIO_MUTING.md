# IMPORTANTE: Áudio da Aba Durante Gravação

## ⚠️ Comportamento Esperado

Quando você clica em "Iniciar Gravação", o **áudio da aba será silenciado automaticamente**. Isso é uma limitação do Chrome com a API `tabCapture` e **não é um bug**.

## Por que isso acontece?

A API `chrome.tabCapture` do Chrome Manifest V3 captura o stream de áudio da aba, redirecionando-o para a extensão. Quando isso acontece:

1. ✅ **Áudio está sendo capturado** (mesmo sem você ouvir)
2. ⚠️ **Aba fica muda** (comportamento normal)
3. ✅ **Vídeo continua reproduzindo** (visual mantém)
4. ✅ **Transcrição funcionará normalmente**

## Como usar corretamente

### Passo a Passo

1. **Abra o vídeo** (YouTube, Vimeo, etc.)
2. **Reproduza o vídeo** (deixe tocando com áudio)
3. **Abra a extensão StudyCap**
4. **Clique em "Iniciar Gravação"**
   - ⚠️ O áudio da aba será **silenciado automaticamente**
   - ✅ Isso é **NORMAL** e esperado
   - ✅ O áudio **ESTÁ sendo capturado** internamente
5. **Aguarde o vídeo reproduzir** (mesmo sem ouvir)
6. **Clique em "Parar Gravação"**
7. **Aguarde a transcrição**

### ✅ Checklist Antes de Gravar

- [ ] Vídeo carregado e pronto
- [ ] Vídeo reproduzindo (play pressionado)
- [ ] Volume da aba não está mudo ANTES de iniciar gravação
- [ ] Certifique-se de que há áudio no vídeo

## Soluções Alternativas

### Opção 1: Usar outra aba para ouvir (Recomendado)

Se você precisa ouvir o áudio enquanto grava:

1. Abra o mesmo vídeo em **duas abas**
2. **Aba 1**: Deixe tocando normalmente (para ouvir)
3. **Aba 2**: Use para capturar com StudyCap (ficará muda)

### Opção 2: Legendas

Se o vídeo tem legendas, ative-as para acompanhar o conteúdo enquanto grava:
- YouTube: Clique no botão "CC"
- Outros players: Procure opção de legendas

### Opção 3: Gravar sem ouvir

A opção mais simples:
- Inicie a gravação
- Deixe o vídeo reproduzir (mesmo sem áudio)
- Pare a gravação
- Você terá a transcrição completa!

## Verificando se está Funcionando

### Durante a Gravação

✅ **Sinais de que está capturando corretamente:**
- Timer da extensão contando
- Status "Gravando..." na extensão
- Vídeo reproduzindo (mesmo sem áudio)
- Ícone de captura na aba (círculo vermelho ou ícone)

❌ **Sinais de problema:**
- Timer não inicia
- Erro ao clicar em "Iniciar Gravação"
- Vídeo não reproduz

### Logs de Debug

Para verificar se está capturando áudio:

1. Abra o console do Service Worker:
   - `chrome://extensions/` → "Inspecionar visualizações"
   
2. Procure por logs:
```
[Offscreen] Chunk recebido: XXXX bytes
[Offscreen] MediaRecorder parado, processando X chunks
[Background] Blob criado: XXXXX bytes
```

Se você vê esses logs com bytes > 0, o áudio está sendo capturado!

## Problemas Comuns

### "no audio track found in file"

**Causa:** O arquivo de áudio está vazio (0 bytes)

**Soluções:**
1. Certifique-se de que o vídeo estava **realmente reproduzindo**
2. Verifique se o vídeo **TEM áudio** (alguns vídeos são só visual)
3. Aguarde pelo menos **10-15 segundos** antes de parar
4. Teste com um vídeo conhecido (ex: música do YouTube)

### Áudio volta após parar gravação?

**Sim!** Quando você:
1. Clica em "Parar Gravação"
2. Fecha a extensão
3. Recarrega a página

O áudio da aba voltará ao normal.

## Limitações Técnicas

### Por que não posso ouvir E gravar?

A API `tabCapture` do Chrome **redireciona** o stream de áudio para a extensão. Não há como:
- ✅ Capturar o áudio **E**
- ❌ Deixar ele tocar na aba simultaneamente

Isso é uma limitação de segurança do Chrome para evitar:
- Loops de áudio
- Feedback
- Captura não autorizada

### Alternativas Futuras

No futuro, poderemos implementar:
- 🔧 **Audio Worklet**: Para duplicar o stream
- 🔧 **Screen Capture API**: Capturar tela + áudio
- 🔧 **Modo Desktop**: Aplicação nativa sem limitações

Mas todas têm trade-offs e complexidade maior.

## TL;DR (Resumo)

✅ **ISSO É NORMAL:**
- Áudio fica mudo ao gravar
- Continua capturando internamente
- Funciona perfeitamente

✅ **FAÇA:**
- Deixe vídeo reproduzindo
- Inicie gravação
- Aguarde (mesmo sem ouvir)
- Pare gravação

❌ **NÃO FAÇA:**
- Pausar vídeo durante gravação
- Fechar aba durante gravação
- Mutar aba ANTES de gravar
- Gravar vídeos sem áudio

## Ainda tem dúvidas?

Veja também:
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Solução de problemas
- [README.md](README.md) - Documentação geral
- [GROQ_SETUP.md](GROQ_SETUP.md) - Configuração da API
