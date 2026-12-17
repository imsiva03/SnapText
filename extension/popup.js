const captureBtn = document.getElementById("captureBtn");
const pasteImageBtn = document.getElementById("pasteImageBtn");
const openUploadBtn = document.getElementById("openUploadBtn");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");
const resultText = document.getElementById("resultText");
const statusEl = document.getElementById("status");

function setStatus(message, isError = false) {
  statusEl.textContent = message || "";
  statusEl.classList.toggle("error", isError);
}

async function processImageBlob(blob) {
  setStatus("Extracting text from image...");
  try {
    const text = await window.SnapTextClient.extractFromBlob(blob);
    resultText.value = text;
    copyBtn.disabled = !text;

    if (!text) {
      setStatus("No text detected in image.");
      return;
    }

    await navigator.clipboard.writeText(text);
    setStatus("Extracted and copied to clipboard!");
  } catch (err) {
    setStatus(err.message || "OCR failed.", true);
  }
}

async function loadLastResult() {
  const { lastText = "", lastError = null, updatedAt = null } =
    await chrome.storage.local.get(["lastText", "lastError", "updatedAt"]);

  if (lastError) {
    setStatus(lastError, true);
  } else if (updatedAt && lastText) {
    setStatus("Last capture copied to clipboard.");
  } else {
    setStatus("Capture a tab, paste a snip (Ctrl+V), or open a PC image.");
  }

  resultText.value = lastText;
  copyBtn.disabled = !lastText;
}

captureBtn.addEventListener("click", async () => {
  const response = await chrome.runtime.sendMessage({ action: "start-capture" });
  if (response && !response.success) {
    setStatus(response.error || "Cannot capture this page.", true);
    return;
  }
  window.close();
});

pasteImageBtn.addEventListener("click", async () => {
  try {
    const blob = await window.SnapTextClient.readClipboardImage();
    if (!blob) {
      setStatus("No image in clipboard. Take a snip (Win+Shift+S) first.", true);
      return;
    }
    await processImageBlob(blob);
  } catch {
    setStatus("Press Ctrl+V inside this popup to paste your screenshot.", true);
  }
});

document.addEventListener("paste", async (event) => {
  const blob = window.SnapTextClient.findPastedImage(event.clipboardData);
  if (!blob) {
    return;
  }
  event.preventDefault();
  await processImageBlob(blob);
});

openUploadBtn.addEventListener("click", async () => {
  await chrome.tabs.create({ url: chrome.runtime.getURL("upload.html") });
  window.close();
});

copyBtn.addEventListener("click", async () => {
  if (!resultText.value) {
    return;
  }
  await navigator.clipboard.writeText(resultText.value);
  setStatus("Copied to clipboard!");
});

clearBtn.addEventListener("click", async () => {
  await chrome.storage.local.remove(["lastText", "lastError", "updatedAt"]);
  resultText.value = "";
  copyBtn.disabled = true;
  setStatus("Cleared.");
});

loadLastResult();
