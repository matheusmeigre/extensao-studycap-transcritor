const GroqUtils = {
  async transcribe(audioBlob, apiKey) {
    const formData = new FormData();
    formData.append("file", audioBlob, "audio.webm");
    formData.append("model", "whisper-large-v3");
    formData.append("language", "pt");
    formData.append("response_format", "json");

    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error?.message || `Erro HTTP: ${response.status}`
        );
      }

      const data = await response.json();
      return data.text;
    } catch (error) {
      console.error("Erro na transcrição:", error);
      throw new Error(`Falha na transcrição: ${error.message}`);
    }
  },

  async generateCompletion(messages, apiKey, options = {}) {
    const defaultOptions = {
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 8000,
    };

    const requestOptions = { ...defaultOptions, ...options };

    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...requestOptions,
            messages,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error?.message || `Erro HTTP: ${response.status}`
        );
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error("Erro ao gerar completion:", error);
      throw new Error(`Falha ao gerar resposta: ${error.message}`);
    }
  },

  async generateEducationalMaterial(transcript, apiKey) {
    const systemPrompt = `Você é um assistente educacional especializado em criar materiais didáticos de alta qualidade. 
Seu objetivo é transformar transcrições de vídeos educacionais em conteúdo estruturado e de fácil compreensão.`;

    const userPrompt = `Com base na seguinte transcrição de uma aula ou vídeo educativo, crie um material didático completo e estruturado:

**TRANSCRIÇÃO:**
${transcript}

**INSTRUÇÕES:**
Crie um material didático organizado da seguinte forma:

# Resumo Executivo
[Um resumo conciso do conteúdo em 2-3 parágrafos]

# Conceitos-Chave
[Lista dos principais conceitos abordados com breve explicação de cada um]

# Desenvolvimento Detalhado
[Explicação aprofundada dos tópicos mais importantes, organizados em seções]

# Exemplos e Aplicações
[Se houver exemplos na transcrição, destaque-os aqui]

# Conclusão
[Síntese final do aprendizado e principais takeaways]

# Sugestões de Estudo
[Dicas para fixação do conteúdo]

Use formatação markdown para melhor organização. Seja claro, objetivo e didático.`;

    const messages = [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ];

    return await this.generateCompletion(messages, apiKey, {
      temperature: 0.7,
      max_tokens: 8000,
    });
  },

  async validateApiKey(apiKey) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/models", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      });

      return response.ok;
    } catch (error) {
      return false;
    }
  },

  formatError(error) {
    if (error.message.includes("API key")) {
      return "API Key inválida ou expirada. Verifique sua configuração.";
    }
    if (
      error.message.includes("quota") ||
      error.message.includes("rate_limit")
    ) {
      return "Limite de uso da API excedido. Verifique seu plano Groq.";
    }
    if (error.message.includes("network") || error.message.includes("fetch")) {
      return "Erro de conexão. Verifique sua internet.";
    }
    return error.message;
  },
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = GroqUtils;
}
