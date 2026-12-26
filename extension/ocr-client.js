window.SnapTextClient = {
  async blobToPngDataUrl(blob) {
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    
    return canvas.toDataURL("image/png");
  },

  async extractFromBlob(blob) {
    const pngDataUrl = await this.blobToPngDataUrl(blob);
    const response = await chrome.runtime.sendMessage({
      action: "ocr-crop",
      dataUrl: pngDataUrl
    });

    if (!response || !response.success) {
      throw new Error(response?.error || "OCR failed.");
    }

    return response.text || "";
  },

  async readClipboardImage() {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      const imageType = item.types.find((type) => type.startsWith("image/"));
      if (imageType) {
        return item.getType(imageType);
      }
    }
    return null;
  },

  findPastedImage(clipboardData) {
    const items = clipboardData?.items;
    if (!items) {
      return null;
    }
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        return item.getAsFile();
      }
    }
    return null;
  }
};
