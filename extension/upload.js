const dropzone = document.getElementById("dropzone");
const chooseBtn = document.getElementById("chooseBtn");
const pasteBtn = document.getElementById("pasteBtn");
const fileInput = document.getElementById("fileInput");
const previewImg = document.getElementById("previewImg");
const previewEmpty = document.getElementById("previewEmpty");
const resultText = document.getElementById("resultText");
const copyBtn = document.getElementById("copyBtn");
const statusEl = document.getElementById("status");

let currentPreviewUrl = null;

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

function showPreview(blob) {
  if (currentPreviewUrl) {
    URL.revokeObjectURL(currentPreviewUrl);
  }
  currentPreviewUrl = URL.createObjectURL(blob);
  previewImg.src = currentPreviewUrl;
  previewImg.style.display = "block";
  previewEmpty.style.display = "none";
}

async function handleImageBlob(blob) {
  showPreview(blob);
  setStatus("Extracting text...");
  copyBtn.disabled = true;

  try {
    const text = await window.SnapTextClient.extractFromBlob(blob);
    resultText.value = text;
    copyBtn.disabled = !text;

    if (!text) {
      setStatus("No text detected in this image.");
      return;
    }

    await navigator.clipboard.writeText(text);
    setStatus("Text extracted and copied to clipboard!");
  } catch (err) {
    setStatus(err.message || "OCR failed.", true);
  }
}

chooseBtn.addEventListener("click", () => {
  fileInput.click();
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];
  if (file) {
    await handleImageBlob(file);
  }
  fileInput.value = "";
});

pasteBtn.addEventListener("click", async () => {
  try {
    const blob = await window.SnapTextClient.readClipboardImage();
    if (!blob) {
      setStatus("No image found in clipboard. Take a snip (Win+Shift+S) first.", true);
      return;
    }
    await handleImageBlob(blob);
  } catch {
    setStatus("Press Ctrl+V anywhere on this page to paste your screenshot.", true);
  }
});

document.addEventListener("paste", async (event) => {
  const blob = window.SnapTextClient.findPastedImage(event.clipboardData);
  if (!blob) {
    return;
  }
  event.preventDefault();
  await handleImageBlob(blob);
});

dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropzone.classList.add("dragover");
});

dropzone.addEventListener("dragleave", () => {
  dropzone.classList.remove("dragover");
});

dropzone.addEventListener("drop", async (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragover");
  const file = Array.from(event.dataTransfer?.files || []).find((f) =>
    f.type.startsWith("image/")
  );
  if (!file) {
    setStatus("Please drop a valid image file.", true);
    return;
  }
  await handleImageBlob(file);
});

copyBtn.addEventListener("click", async () => {
  if (!resultText.value) {
    return;
  }
  await navigator.clipboard.writeText(resultText.value);
  setStatus("Copied to clipboard!");
});
