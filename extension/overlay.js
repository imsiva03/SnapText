(() => {
  if (window.__snaptextInitialized) {
    return;
  }
  window.__snaptextInitialized = true;

  let activeScreenshotUrl = null;

  function showToast(message, isError = false) {
    const existing = document.querySelector(".snaptext-toast");
    if (existing) {
      existing.remove();
    }
    const toast = document.createElement("div");
    toast.className = `snaptext-toast${isError ? " error" : ""}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  async function copyToClipboard(text) {
    if (!text) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
  }

  function cropScreenshot(dataUrl, rect) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const dpr = window.devicePixelRatio || 1;
        const sx = Math.max(0, Math.round(rect.left * dpr));
        const sy = Math.max(0, Math.round(rect.top * dpr));
        const sw = Math.max(1, Math.round(rect.width * dpr));
        const sh = Math.max(1, Math.round(rect.height * dpr));

        const canvas = document.createElement("canvas");
        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = () => reject(new Error("Failed to load captured tab image."));
      img.src = dataUrl;
    });
  }

  function openSelectionOverlay(screenshotDataUrl) {
    const existing = document.getElementById("snaptext-overlay");
    if (existing) {
      existing.remove();
    }

    activeScreenshotUrl = screenshotDataUrl;

    const overlay = document.createElement("div");
    overlay.id = "snaptext-overlay";

    const selection = document.createElement("div");
    selection.id = "snaptext-selection";

    const hint = document.createElement("div");
    hint.id = "snaptext-hint";
    hint.textContent = "Drag to select text area • Press Esc to cancel";

    overlay.appendChild(selection);
    overlay.appendChild(hint);
    document.body.appendChild(overlay);

    let startX = 0;
    let startY = 0;
    let isDragging = false;

    function cleanup() {
      document.removeEventListener("keydown", onKeyDown, true);
      overlay.remove();
    }

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        cleanup();
      }
    }

    document.addEventListener("keydown", onKeyDown, true);

    overlay.addEventListener("mousedown", (event) => {
      if (event.button !== 0) {
        return;
      }
      isDragging = true;
      startX = event.clientX;
      startY = event.clientY;
      selection.style.display = "block";
      selection.style.left = `${startX}px`;
      selection.style.top = `${startY}px`;
      selection.style.width = "0px";
      selection.style.height = "0px";
    });

    overlay.addEventListener("mousemove", (event) => {
      if (!isDragging) {
        return;
      }
      const left = Math.min(startX, event.clientX);
      const top = Math.min(startY, event.clientY);
      const width = Math.abs(event.clientX - startX);
      const height = Math.abs(event.clientY - startY);

      selection.style.left = `${left}px`;
      selection.style.top = `${top}px`;
      selection.style.width = `${width}px`;
      selection.style.height = `${height}px`;
    });

    overlay.addEventListener("mouseup", async (event) => {
      if (!isDragging) {
        return;
      }
      isDragging = false;

      const rect = {
        left: Math.min(startX, event.clientX),
        top: Math.min(startY, event.clientY),
        width: Math.abs(event.clientX - startX),
        height: Math.abs(event.clientY - startY)
      };

      cleanup();

      if (rect.width < 5 || rect.height < 5) {
        return;
      }

      try {
        showToast("Extracting text...");
        const croppedDataUrl = await cropScreenshot(activeScreenshotUrl, rect);
        const response = await chrome.runtime.sendMessage({
          action: "ocr-crop",
          dataUrl: croppedDataUrl
        });

        if (!response || !response.success) {
          showToast(response?.error || "OCR failed.", true);
          return;
        }

        if (!response.text) {
          showToast("No text detected in selected region.");
          return;
        }

        await copyToClipboard(response.text);
        showToast("Text copied to clipboard!");
      } catch (err) {
        showToast(err.message || "SnapText failed.", true);
      }
    });
  }

  chrome.runtime.onMessage.addListener((message) => {
    if (message.action === "show-overlay" && message.screenshotDataUrl) {
      openSelectionOverlay(message.screenshotDataUrl);
    }
  });
})();
