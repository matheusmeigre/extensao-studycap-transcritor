let captureState = {
  isCapturing: false,
  streamId: null,
  tabId: null,
  audioChunks: [],
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "startCapture") {
    handleStartCapture(message.tabId)
      .then((result) => sendResponse(result))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (message.action === "stopCapture") {
    handleStopCapture()
      .then((result) => sendResponse(result))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (message.action === "getStatus") {
    sendResponse({ isCapturing: captureState.isCapturing });
    return true;
  }

  if (message.action === "audioChunk") {
    console.log(
      `[Background] Chunk ${message.chunkIndex + 1}/${
        message.totalChunks
      } recebido:`,
      message.chunkData ? message.chunkData.length : 0,
      "bytes"
    );
    // Converter array normal de volta para Uint8Array
    const uint8Array = new Uint8Array(message.chunkData);
    captureState.audioChunks.push(uint8Array);
    console.log(
      "[Background] Uint8Array armazenado:",
      uint8Array.length,
      "bytes | Total de chunks:",
      captureState.audioChunks.length
    );
    return false;
  }

  if (message.action === "audioBlobReady") {
    console.log(
      "[Background] Blob de áudio pronto:",
      message.blobSize,
      "bytes"
    );
    return false;
  }

  if (message.action === "captureEnded") {
    console.log("[Background] Captura finalizada, processando áudio...");
    processAudio();
    return false;
  }

  if (message.action === "captureError") {
    console.error("[Background] Erro na captura:", message.error);
    notifyPopup("error", { error: message.error });
    captureState.audioChunks = [];
    captureState.isCapturing = false;
    closeOffscreenDocument();
    return false;
  }
});

async function handleStartCapture(tabId) {
  try {
    console.log("[Background] Iniciando captura para tab:", tabId);

    const streamId = await new Promise((resolve, reject) => {
      chrome.tabCapture.getMediaStreamId({ targetTabId: tabId }, (id) => {
        if (chrome.runtime.lastError) {
          console.error(
            "[Background] Erro ao obter streamId:",
            chrome.runtime.lastError
          );
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          console.log("[Background] StreamId obtido:", id);
          resolve(id);
        }
      });
    });

    if (!streamId) {
      throw new Error("Falha ao capturar stream");
    }

    captureState.isCapturing = true;
    captureState.streamId = streamId;
    captureState.tabId = tabId;
    captureState.audioChunks = [];

    await createOffscreenDocument();

    await sendMessageToOffscreen({
      action: "initCapture",
      streamId: streamId,
    });

    return { success: true };
  } catch (error) {
    captureState.isCapturing = false;
    throw error;
  }
}

async function handleStopCapture() {
  try {
    await sendMessageToOffscreen({ action: "stopCapture" });

    captureState.isCapturing = false;
    captureState.streamId = null;

    return { success: true };
  } catch (error) {
    throw error;
  }
}

async function sendMessageToOffscreen(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}

async function createOffscreenDocument() {
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
  });

  if (existingContexts.length > 0) {
    return;
  }

  await chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["USER_MEDIA"],
    justification: "Captura e processamento de áudio da aba",
  });

  await new Promise((resolve) => setTimeout(resolve, 100));
}

async function closeOffscreenDocument() {
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
  });

  if (existingContexts.length > 0) {
    await chrome.offscreen.closeDocument();
  }
}

async function processAudio() {
  try {
    console.log("[Background] Iniciando processamento de áudio...");
    console.log(
      "[Background] Chunks recebidos:",
      captureState.audioChunks.length
    );

    if (captureState.audioChunks.length === 0) {
      throw new Error("Nenhum dado de áudio capturado");
    }

    const result = await chrome.storage.local.get(["apiKey"]);
    if (!result.apiKey) {
      throw new Error("API Key não configurada");
    }

    notifyPopup("transcriptionComplete");

    let totalBytes = 0;
    captureState.audioChunks.forEach((chunk) => {
      totalBytes += chunk.length;
    });

    console.log("[Background] Total de bytes a concatenar:", totalBytes);

    const concatenated = new Uint8Array(totalBytes);
    let offset = 0;

    captureState.audioChunks.forEach((chunk) => {
      concatenated.set(chunk, offset);
      offset += chunk.length;
    });

    console.log(
      "[Background] Array concatenado:",
      concatenated.length,
      "bytes"
    );

    const audioBlob = new Blob([concatenated], {
      type: "audio/webm",
    });

    console.log("[Background] Blob criado:", audioBlob.size, "bytes");

    if (audioBlob.size === 0 || audioBlob.size < 1000) {
      throw new Error(
        `O arquivo de áudio é muito pequeno (${audioBlob.size} bytes). Certifique-se de que o vídeo estava reproduzindo durante a gravação e grave por pelo menos 10 segundos.`
      );
    }

    const transcript = await transcribeAudio(audioBlob, result.apiKey);

    const material = await generateMaterial(transcript, result.apiKey);

    notifyPopup("processingComplete", {
      transcript: transcript,
      material: material,
    });

    captureState.audioChunks = [];
    await closeOffscreenDocument();
  } catch (error) {
    console.error("Erro ao processar áudio:", error);
    notifyPopup("error", { error: error.message });
    captureState.audioChunks = [];
    await closeOffscreenDocument();
  }
}

async function transcribeAudio(audioBlob, apiKey) {
  const formData = new FormData();
  formData.append("file", audioBlob, "audio.webm");
  formData.append("model", "whisper-large-v3");
  formData.append("language", "pt");
  formData.append("response_format", "json");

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
    const error = await response.json();
    throw new Error(error.error?.message || "Erro na transcrição");
  }

  const data = await response.json();
  return data.text;
}

async function generateMaterial(transcript, apiKey) {
  const prompt = `Você é um assistente educacional. Com base na seguinte transcrição de uma aula ou vídeo educativo, crie um material didático estruturado contendo:

1. **Resumo**: Um resumo conciso do conteúdo (2-3 parágrafos)
2. **Conceitos-Chave**: Lista dos principais conceitos abordados
3. **Pontos Importantes**: Detalhamento dos tópicos mais relevantes
4. **Conclusão**: Síntese final do aprendizado

Transcrição:
${transcript}

Formate a resposta de forma clara e didática, usando markdown para organização.`;

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content:
              "Você é um assistente educacional especializado em criar materiais didáticos.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 8000,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "Erro ao gerar material");
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

function notifyPopup(action, data = {}) {
  chrome.runtime
    .sendMessage({
      action: action,
      ...data,
    })
    .catch(() => {});
}
