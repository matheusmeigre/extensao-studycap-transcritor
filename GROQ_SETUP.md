# Como Obter sua Groq API Key

## Passo a Passo

### 1. Criar Conta na Groq

1. Acesse: https://console.groq.com
2. Clique em "Sign Up" ou "Create Account"
3. Use sua conta Google, GitHub ou e-mail
4. Confirme seu e-mail se necessário

### 2. Obter API Key

1. Após login, vá para: https://console.groq.com/keys
2. Clique em "Create API Key"
3. Dê um nome descritivo (ex: "StudyCap Extension")
4. Copie a chave que começa com `gsk_`
5. ⚠️ **IMPORTANTE**: Salve em local seguro, não será mostrada novamente

### 3. Configurar na Extensão

1. Abra a extensão StudyCap no Chrome
2. Cole a API Key no campo indicado
3. Clique em "Salvar Configuração"
4. Pronto! Você já pode usar a extensão

## Planos e Limites

### Plano Free (Gratuito)

**Transcrição (Whisper Large V3):**
- Rate Limit: 20 requisições/minuto
- Tamanho máximo: 25MB por arquivo
- Suporte para 98 idiomas
- Transcrição em tempo real

**Chat (Llama 3.3 70B):**
- Rate Limit: 30 requisições/minuto
- Tokens: 6.000 requisições/dia
- Context window: 128K tokens
- Velocidade: até 800 tokens/segundo

### Vantagens do Groq

✅ **Velocidade Incomparável**: Até 18x mais rápido que OpenAI  
✅ **Gratuito para Começar**: Não requer cartão de crédito  
✅ **Alta Performance**: Hardware LPU (Language Processing Unit)  
✅ **Modelos de Ponta**: Whisper Large V3, Llama 3.3 70B, Mixtral  
✅ **Rate Limits Generosos**: Mais requisições que concorrentes

## Modelos Disponíveis

### Para Transcrição
- **whisper-large-v3**: Melhor modelo Whisper disponível
  - Mais preciso que v2
  - Suporte multilíngue
  - Baixa taxa de alucinação

### Para Geração de Material
A extensão usa **llama-3.3-70b-versatile**, mas você pode testar outros:
- **llama-3.3-70b-versatile**: Melhor relação qualidade/velocidade
- **mixtral-8x7b-32768**: Mais rápido, ótimo para resumos
- **llama-3.1-70b-versatile**: Versão anterior, também excelente

## Segurança

🔒 **Sua API Key fica apenas no seu navegador**  
🔒 Armazenada localmente com `chrome.storage.local`  
🔒 Nunca é enviada para servidores externos  
🔒 Comunicação HTTPS criptografada com Groq

## Troubleshooting

### "Invalid API Key"
- Verifique se copiou a chave completa (começa com `gsk_`)
- Certifique-se de que não há espaços extras
- Confirme que a chave não foi revogada no console Groq

### "Rate Limit Exceeded"
- Aguarde 1 minuto antes de tentar novamente
- Considere gravar áudios menores
- Verifique seus limites em: https://console.groq.com/settings/limits

### "Audio file too large"
- Máximo de 25MB por arquivo
- Grave vídeos de até 15-20 minutos
- Considere usar qualidade de áudio menor se necessário

## Links Úteis

- **Console Groq**: https://console.groq.com
- **Documentação**: https://console.groq.com/docs
- **Status da API**: https://status.groq.com
- **Comunidade**: https://discord.gg/groq
- **Modelos Disponíveis**: https://console.groq.com/docs/models

## Comparação: Groq vs OpenAI

| Recurso | Groq (Free) | OpenAI (Pago) |
|---------|-------------|---------------|
| Custo inicial | $0 | ~$5/mês mínimo |
| Velocidade | 800 tok/s | 40-60 tok/s |
| Whisper | Large V3 | V2/V3 |
| Rate Limit | Generoso | Restritivo |
| Cartão necessário | Não | Sim |
| Qualidade | Excelente | Excelente |

## Suporte

Para dúvidas sobre a API Groq:
- Documentação oficial: https://console.groq.com/docs
- Discord da Groq: https://discord.gg/groq

Para dúvidas sobre a extensão:
- Veja: TROUBLESHOOTING.md
- Verifique os logs do console
