let mediaRecorder = null;
let audioStream = null;
let chunks = [];

console.log("[Offscreen] Script carregado");

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("[Offscreen] Mensagem recebida:", message.action);

  if (message.action === "initCapture") {
    initCapture(message.streamId)
      .then(() => {
        console.log("[Offscreen] Captura iniciada com sucesso");
        sendResponse({ success: true });
      })
      .catch((error) => {
        console.error("[Offscreen] Erro ao iniciar captura:", error);
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }

  if (message.action === "stopCapture") {
    try {
      stopCapture();
      console.log("[Offscreen] Captura parada");
      sendResponse({ success: true });
    } catch (error) {
      console.error("[Offscreen] Erro ao parar captura:", error);
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }
});

async function initCapture(streamId) {
  try {
    console.log("[Offscreen] Iniciando captura com streamId:", streamId);

    audioStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        mandatory: {
          chromeMediaSource: "tab",
          chromeMediaSourceId: streamId,
        },
      },
      video: false,
    });

    chunks = [];

    console.log("[Offscreen] Stream obtido, criando MediaRecorder");

    mediaRecorder = new MediaRecorder(audioStream, {
      mimeType: "audio/webm;codecs=opus",
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
        console.log("[Offscreen] Chunk recebido:", event.data.size, "bytes");
      }
    };

    mediaRecorder.onstop = async () => {
      console.log(
        "[Offscreen] MediaRecorder parado, processando",
        chunks.length,
        "chunks"
      );

      if (chunks.length === 0) {
        console.error("[Offscreen] Nenhum chunk de áudio capturado!");
        chrome.runtime.sendMessage({
          action: "captureError",
          error:
            "Nenhum áudio foi capturado. Verifique se o vídeo estava reproduzindo.",
        });
        cleanup();
        return;
      }

      const audioBlob = new Blob(chunks, { type: "audio/webm" });

      console.log("[Offscreen] Blob de áudio criado:", audioBlob.size, "bytes");

      chrome.runtime.sendMessage({
        action: "audioBlobReady",
        blobSize: audioBlob.size,
      });

      const reader = new FileReader();
      reader.onload = () => {
        const arrayBuffer = reader.result;
        console.log(
          "[Offscreen] ArrayBuffer pronto:",
          arrayBuffer.byteLength,
          "bytes",
          "Tipo:",
          typeof arrayBuffer
        );

        if (arrayBuffer.byteLength === 0) {
          console.error("[Offscreen] ArrayBuffer está vazio!");
          chrome.runtime.sendMessage({
            action: "captureError",
            error: "Falha ao processar áudio capturado - ArrayBuffer vazio",
          });
          cleanup();
          return;
        }

        // Dividir em chunks de 1MB para evitar limitações do sendMessage
        const CHUNK_SIZE = 1024 * 1024; // 1MB
        const totalChunks = Math.ceil(arrayBuffer.byteLength / CHUNK_SIZE);

        console.log(
          `[Offscreen] Dividindo em ${totalChunks} chunks de até ${CHUNK_SIZE} bytes`
        );

        for (let i = 0; i < totalChunks; i++) {
          const start = i * CHUNK_SIZE;
          const end = Math.min(start + CHUNK_SIZE, arrayBuffer.byteLength);
          const chunkBuffer = arrayBuffer.slice(start, end);

          // Converter para Uint8Array para enviar (ArrayBuffer puro não funciona em sendMessage)
          const chunkArray = new Uint8Array(chunkBuffer);
          // Converter para array normal para serialização JSON
          const chunkData = Array.from(chunkArray);

          console.log(
            `[Offscreen] Enviando chunk ${i + 1}/${totalChunks}: ${
              chunkData.length
            } bytes`
          );

          chrome.runtime.sendMessage({
            action: "audioChunk",
            chunkData: chunkData,
            chunkIndex: i,
            totalChunks: totalChunks,
          });
        }

        chrome.runtime.sendMessage({
          action: "captureEnded",
        });

        cleanup();
      };

      reader.onerror = () => {
        console.error("[Offscreen] Erro ao ler blob:", reader.error);
        chrome.runtime.sendMessage({
          action: "captureError",
          error: "Erro ao processar áudio capturado",
        });
        cleanup();
      };

      reader.readAsArrayBuffer(audioBlob);
    };

    console.log("[Offscreen] Iniciando gravação");
    mediaRecorder.start(1000);
  } catch (error) {
    console.error("[Offscreen] Erro ao iniciar captura:", error);
    cleanup();
    throw error;
  }
}

function stopCapture() {
  console.log("[Offscreen] Parando captura");
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
}

function cleanup() {
  console.log("[Offscreen] Limpando recursos");
  if (audioStream) {
    audioStream.getTracks().forEach((track) => track.stop());
    audioStream = null;
  }

  mediaRecorder = null;
  chunks = [];
}
