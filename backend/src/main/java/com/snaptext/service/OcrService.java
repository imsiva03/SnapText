package com.snaptext.service;

import net.sourceforge.tess4j.ITesseract;
import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;

/**
 * Service responsible for decoding uploaded images and running Tesseract OCR via Tess4J.
 */
@Service
public class OcrService {

    private final ThreadLocal<ITesseract> tesseractThreadLocal;

    public OcrService(
            @Value("${tesseract.datapath}") String dataPath,
            @Value("${tesseract.language:eng}") String language) {
        this.tesseractThreadLocal = ThreadLocal.withInitial(() -> {
            Tesseract tesseract = new Tesseract();
            tesseract.setDatapath(dataPath);
            tesseract.setLanguage(language);
            return tesseract;
        });
    }

    /**
     * Extracts text from an uploaded image file.
     *
     * @param file multipart image (PNG, JPEG, etc.)
     * @return trimmed OCR text
     */
    public String extractText(MultipartFile file) throws IOException, TesseractException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file must not be empty.");
        }

        BufferedImage image = ImageIO.read(file.getInputStream());
        if (image == null) {
            throw new IllegalArgumentException("Unsupported or unreadable image format.");
        }

        String result = tesseractThreadLocal.get().doOCR(image);
        return result == null ? "" : result.trim();
    }
}
