let timerInterval = null;
let startTime = 0;

const elements = {
  configSection: document.getElementById("configSection"),
  controlSection: document.getElementById("controlSection"),
  historySection: document.getElementById("historySection"),
  tabs: document.getElementById("tabs"),
  apiKeyInput: document.getElementById("apiKey"),
  saveApiKeyBtn: document.getElementById("saveApiKey"),
  startCaptureBtn: document.getElementById("startCapture"),
  stopCaptureBtn: document.getElementById("stopCapture"),
  changeApiKeyBtn: document.getElementById("changeApiKey"),
  statusDot: document.getElementById("statusDot"),
  statusText: document.getElementById("statusText"),
  timer: document.getElementById("timer"),
  timerDisplay: document.getElementById("timerDisplay"),
  outputSection: document.getElementById("outputSection"),
  transcriptBox: document.getElementById("transcriptBox"),
  materialBox: document.getElementById("materialBox"),
  copyMaterialBtn: document.getElementById("copyMaterial"),
  loader: document.getElementById("loader"),
  loaderText: document.getElementById("loaderText"),
  historyList: document.getElementById("historyList"),
  clearHistoryBtn: document.getElementById("clearHistory"),
};

async function init() {
  const result = await chrome.storage.local.get(["apiKey"]);

  if (result.apiKey) {
    showControlSection();
  } else {
    showConfigSection();
  }

  checkCaptureStatus();
}

function showConfigSection() {
  elements.configSection.style.display = "block";
  elements.controlSection.style.display = "none";
  elements.historySection.style.display = "none";
  elements.tabs.style.display = "none";
}

function showControlSection() {
  elements.configSection.style.display = "none";
  elements.controlSection.style.display = "block";
  elements.historySection.style.display = "none";
  elements.tabs.style.display = "flex";
  switchTab("capture");
}

// Sistema de abas
function switchTab(tabName) {
  document.querySelectorAll(".tab-button").forEach((btn) => {
    btn.classList.remove("active");
  });

  const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
  if (activeBtn) activeBtn.classList.add("active");

  if (tabName === "capture") {
    elements.controlSection.style.display = "block";
    elements.historySection.style.display = "none";
  } else if (tabName === "history") {
    elements.controlSection.style.display = "none";
    elements.historySection.style.display = "block";
    loadHistory();
  }
}

document.querySelectorAll(".tab-button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.getAttribute("data-tab");
    switchTab(tab);
  });
});

elements.saveApiKeyBtn.addEventListener("click", async () => {
  const apiKey = elements.apiKeyInput.value.trim();

  if (!apiKey || !apiKey.startsWith("gsk_")) {
    alert("Por favor, insira uma API Key válida da Groq");
    return;
  }

  await chrome.storage.local.set({ apiKey });
  elements.apiKeyInput.value = "";
  showControlSection();
});

elements.changeApiKeyBtn.addEventListener("click", () => {
  showConfigSection();
});

elements.startCaptureBtn.addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.runtime.sendMessage(
    {
      action: "startCapture",
      tabId: tab.id,
    },
    (response) => {
      if (response && response.success) {
        updateStatus("recording", "Gravando...");
        elements.startCaptureBtn.disabled = true;
        elements.stopCaptureBtn.disabled = false;
        elements.outputSection.style.display = "none";
        startTimer();
      } else {
        alert(
          "Erro ao iniciar captura: " + (response?.error || "Desconhecido")
        );
      }
    }
  );
});

elements.stopCaptureBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "stopCapture" }, (response) => {
    if (response && response.success) {
      updateStatus("processing", "Processando áudio...");
      elements.startCaptureBtn.disabled = true;
      elements.stopCaptureBtn.disabled = true;
      stopTimer();
      showLoader("Transcrevendo áudio...");
    }
  });
});

elements.copyMaterialBtn.addEventListener("click", () => {
  const text = elements.materialBox.innerText;
  navigator.clipboard.writeText(text).then(() => {
    const originalText = elements.copyMaterialBtn.textContent;
    elements.copyMaterialBtn.textContent = "✓ Copiado!";
    setTimeout(() => {
      elements.copyMaterialBtn.textContent = originalText;
    }, 2000);
  });
});

function updateStatus(state, text) {
  elements.statusText.textContent = text;
  elements.statusDot.className = "status-dot status-" + state;
}

function startTimer() {
  startTime = Date.now();
  elements.timer.style.display = "block";

  timerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(elapsed / 60)
      .toString()
      .padStart(2, "0");
    const seconds = (elapsed % 60).toString().padStart(2, "0");
    elements.timerDisplay.textContent = `${minutes}:${seconds}`;
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  elements.timer.style.display = "none";
  elements.timerDisplay.textContent = "00:00";
}

function showLoader(text) {
  elements.loader.style.display = "flex";
  elements.loaderText.textContent = text;
}

function hideLoader() {
  elements.loader.style.display = "none";
}

async function checkCaptureStatus() {
  chrome.runtime.sendMessage({ action: "getStatus" }, (response) => {
    if (response && response.isCapturing) {
      updateStatus("recording", "Gravando...");
      elements.startCaptureBtn.disabled = true;
      elements.stopCaptureBtn.disabled = false;
      startTimer();
    }
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "transcriptionComplete") {
    hideLoader();
    showLoader("Gerando material didático...");
  }

  if (message.action === "processingComplete") {
    hideLoader();
    updateStatus("ready", "Pronto para gravar");
    elements.startCaptureBtn.disabled = false;
    elements.stopCaptureBtn.disabled = true;

    if (message.transcript) {
      elements.transcriptBox.textContent = message.transcript;
    }

    if (message.material) {
      elements.materialBox.innerHTML = formatMaterial(message.material);
    }

    elements.outputSection.style.display = "block";

    // Salvar no histórico
    saveToHistory(message.transcript, message.material);
  }

  if (message.action === "error") {
    hideLoader();
    updateStatus("error", "Erro");
    elements.startCaptureBtn.disabled = false;
    elements.stopCaptureBtn.disabled = true;
    alert("Erro: " + message.error);
  }
});

function formatMaterial(text) {
  return text
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br>")
    .replace(/^(.+)$/, "<p>$1</p>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

// Funções de histórico
async function saveToHistory(transcript, material) {
  const result = await chrome.storage.local.get(["history"]);
  const history = result.history || [];

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const pageTitle = tab.title || "Vídeo sem título";

  const entry = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    pageTitle: pageTitle,
    pageUrl: tab.url,
    transcript: transcript,
    material: material,
  };

  history.unshift(entry); // Adiciona no início

  // Limita a 50 transcrições
  if (history.length > 50) {
    history.pop();
  }

  await chrome.storage.local.set({ history });
  console.log("[Popup] Transcrição salva no histórico");
}

async function loadHistory() {
  const result = await chrome.storage.local.get(["history"]);
  const history = result.history || [];

  if (history.length === 0) {
    elements.historyList.innerHTML = `
      <div class="empty-state">
        <p>📝 Nenhuma transcrição salva ainda</p>
        <p class="empty-subtitle">Suas transcrições aparecerão aqui</p>
      </div>
    `;
    return;
  }

  elements.historyList.innerHTML = history
    .map(
      (entry) => `
    <div class="history-item" data-id="${entry.id}">
      <div class="history-header-item">
        <div class="history-info">
          <h4 class="history-title">${escapeHtml(entry.pageTitle)}</h4>
          <span class="history-date">${formatDate(entry.timestamp)}</span>
        </div>
        <div class="history-actions">
          <button class="btn-icon expand-btn" data-id="${
            entry.id
          }" title="Expandir">
            <span class="icon-expand">▼</span>
          </button>
          <button class="btn-icon delete-btn" data-id="${
            entry.id
          }" title="Deletar">
            <span class="icon-delete">🗑️</span>
          </button>
        </div>
      </div>
      <div class="history-content" id="content-${
        entry.id
      }" style="display: none;">
        <div class="history-section">
          <h5>Transcrição</h5>
          <div class="history-transcript">${escapeHtml(entry.transcript)}</div>
        </div>
        <div class="history-section">
          <h5>Material Didático</h5>
          <div class="history-material">${formatMaterial(entry.material)}</div>
        </div>
        <button class="btn btn-secondary copy-history-btn" data-id="${
          entry.id
        }">
          Copiar Material
        </button>
      </div>
    </div>
  `
    )
    .join("");

  // Event listeners para expandir/colapsar
  document.querySelectorAll(".expand-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const content = document.getElementById(`content-${id}`);
      const icon = btn.querySelector(".icon-expand");

      if (content.style.display === "none") {
        content.style.display = "block";
        icon.textContent = "▲";
      } else {
        content.style.display = "none";
        icon.textContent = "▼";
      }
    });
  });

  // Event listeners para deletar
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = parseInt(btn.getAttribute("data-id"));
      if (confirm("Deseja realmente deletar esta transcrição?")) {
        await deleteHistoryEntry(id);
        loadHistory();
      }
    });
  });

  // Event listeners para copiar
  document.querySelectorAll(".copy-history-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = parseInt(btn.getAttribute("data-id"));
      const result = await chrome.storage.local.get(["history"]);
      const entry = result.history.find((e) => e.id === id);

      if (entry) {
        navigator.clipboard.writeText(entry.material).then(() => {
          btn.textContent = "✓ Copiado!";
          setTimeout(() => {
            btn.textContent = "Copiar Material";
          }, 2000);
        });
      }
    });
  });
}

async function deleteHistoryEntry(id) {
  const result = await chrome.storage.local.get(["history"]);
  const history = result.history || [];
  const filtered = history.filter((entry) => entry.id !== id);
  await chrome.storage.local.set({ history: filtered });
}

elements.clearHistoryBtn.addEventListener("click", async () => {
  if (
    confirm(
      "Deseja realmente limpar todo o histórico? Esta ação não pode ser desfeita."
    )
  ) {
    await chrome.storage.local.set({ history: [] });
    loadHistory();
  }
});

function formatDate(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Agora mesmo";
  if (diffMins < 60) return `${diffMins} min atrás`;
  if (diffHours < 24) return `${diffHours}h atrás`;
  if (diffDays < 7) return `${diffDays}d atrás`;

  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

init();
