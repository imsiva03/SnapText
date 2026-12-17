const OCR_API_URL = "http://localhost:8080/api/ocr/extract";

async function startCaptureForActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    return;
  }

  // Capture visible tab as PNG data URL
  const screenshotDataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, {
    format: "png"
  });

  // Inject overlay CSS and JS into the active tab
  await chrome.scripting.insertCSS({
    target: { tabId: tab.id },
    files: ["overlay.css"]
  });

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["overlay.js"]
  });

  await chrome.tabs.sendMessage(tab.id, {
    action: "show-overlay",
    screenshotDataUrl
  });
}

async function runOcrOnCroppedImage(dataUrl) {
  const imageResponse = await fetch(dataUrl);
  const blob = await imageResponse.blob();

  const formData = new FormData();
  formData.append("image", blob, "capture.png");

  const apiResponse = await fetch(OCR_API_URL, {
    method: "POST",
    body: formData
  });

  const payload = await apiResponse.json();
  if (!apiResponse.ok || !payload.success) {
    const errorMessage = payload.error || `HTTP ${apiResponse.status}`;
    await chrome.storage.local.set({
      lastError: errorMessage,
      updatedAt: Date.now()
    });
    return { success: false, error: errorMessage };
  }

  const text = payload.text || "";
  await chrome.storage.local.set({
    lastText: text,
    lastError: null,
    updatedAt: Date.now()
  });

  return { success: true, text };
}

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "capture-area") {
    return;
  }
  try {
    await startCaptureForActiveTab();
  } catch (err) {
    console.error("SnapText capture failed:", err);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "start-capture") {
    (async () => {
      try {
        await startCaptureForActiveTab();
        sendResponse({ success: true });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true;
  }

  if (message.action === "ocr-crop") {
    (async () => {
      try {
        const result = await runOcrOnCroppedImage(message.dataUrl);
        sendResponse(result);
      } catch (err) {
        const errorMessage =
          "Could not reach SnapText backend at http://localhost:8080. Is Spring Boot running?";
        await chrome.storage.local.set({
          lastError: errorMessage,
          updatedAt: Date.now()
        });
        sendResponse({ success: false, error: errorMessage });
      }
    })();
    return true;
  }
});
