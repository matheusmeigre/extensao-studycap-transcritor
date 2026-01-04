# Troubleshooting - StudyCap

## Erros Comuns e Soluções

### 1. "chrome.tabCapture.capture is not a function"
**Causa:** API incorreta sendo chamada.
**Solução:** ✅ Corrigido! A extensão agora usa `chrome.tabCapture.getMediaStreamId()`.

### 2. "Extensions cannot capture tabs without the activeTab or tabCapture permission"
**Causa:** Permissões insuficientes.
**Solução:** Verifique se o `manifest.json` tem as permissões:
```json
"permissions": ["tabCapture", "offscreen", "storage", "scripting", "activeTab"]
```

### 3. "Could not establish connection. Receiving end does not exist."
**Causa:** Offscreen document ainda não está pronto.
**Solução:** ✅ Adicionado delay de 100ms após criar offscreen document.

### 4. Áudio não é capturado
**Possíveis causas:**
- A aba não está reproduzindo áudio
- O vídeo está pausado
- Configurações do navegador bloqueando captura

**Soluções:**
1. Certifique-se de que o vídeo está REPRODUZINDO antes de clicar "Iniciar Gravação"
2. Ajuste o volume da aba (não pode estar mudo)
3. Verifique permissões do site em `chrome://settings/content`

### 5. Transcrição falha
**Possíveis causas:**
- API Key inválida
- Rate limit excedido
- Arquivo muito grande (>25MB)

**Soluções:**
1. Verifique sua API Key em https://console.groq.com/keys
2. Confira limites em https://console.groq.com/settings/limits
3. Grave vídeos menores (máx 10-15 minutos)
4. Aguarde alguns minutos se atingiu o rate limit

## Verificação Passo a Passo

### Teste 1: Verificar carregamento da extensão
1. Abra `chrome://extensions/`
2. Encontre "StudyCap"
3. Clique em "Inspecionar visualizações do service worker"
4. Console deve mostrar apenas avisos normais (nenhum erro em vermelho)

### Teste 2: Verificar permissões
1. Navegue até YouTube ou qualquer site com vídeo
2. Abra a extensão
3. Se aparecer tela de configuração, insira sua API Key
4. Deve aparecer "Pronto para gravar" com status verde

### Teste 3: Testar captura
1. Reproduza um vídeo com áudio
2. Abra a extensão
3. Clique "Iniciar Gravação"
4. Timer deve começar a contar
5. Aguarde 10-30 segundos
6. Clique "Parar Gravação"
7. Deve aparecer "Processando..." e depois a transcrição

## Debug Avançado

### Ativar logs completos
Os logs já estão implementados. Para visualizar:

1. **Service Worker (background.js):**
   - `chrome://extensions/` → "Inspecionar visualizações do service worker"

2. **Offscreen Document:**
   - Durante gravação, abra: `chrome://inspect/#workers`
   - Clique "inspect" no worker da extensão

3. **Popup:**
   - Clique com botão direito na extensão → "Inspecionar"

### Logs importantes a procurar

**No Background:**
```
[Background] Iniciando captura para tab: <ID>
[Background] StreamId obtido: <ID>
```

**No Offscreen:**
```
[Offscreen] Script carregado
[Offscreen] Mensagem recebida: initCapture
[Offscreen] Iniciando captura com streamId: <ID>
[Offscreen] Stream obtido, criando MediaRecorder
[Offscreen] Iniciando gravação
[Offscreen] Chunk recebido: <bytes> bytes
```

## Limitações Conhecidas

1. **Apenas abas com áudio:** Não funciona em páginas sem mídia reproduzível
2. **Chrome 109+:** Requer versão moderna do Chrome
3. **Rate Limits Groq:** Plano gratuito tem limites (geralmente muito generosos)
4. **Tamanho máximo:** Whisper aceita até 25MB de áudio
5. **Formato:** Somente áudio WebM/Opus

## Vantagens do Groq vs OpenAI

✅ **Mais rápido:** Processamento até 18x mais veloz  
✅ **Gratuito:** Plano free com limites generosos  
✅ **Rate limits maiores:** Mais requisições por minuto  
✅ **Whisper Large V3:** Melhor modelo de transcrição  
✅ **Llama 3.3 70B:** Qualidade comparável ao GPT-4

## Suporte

Para problemas não resolvidos:
1. Exporte os logs do console
2. Anote o erro exato
3. Teste com vídeo do YouTube (exemplo: https://www.youtube.com/watch?v=dQw4w9WgXcQ)
4. Verifique versão do Chrome: `chrome://version/`
