const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

/**
 * High-Fidelity PDF Service for TalentFlow
 * Uses Puppeteer to render HTML templates into professional PDF documents.
 */

class PdfService {
  constructor() {
    this.storageDir = path.join(__dirname, '../../storage/docs');
    
    // Ensure storage directory exists
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true });
    }
  }

  async generatePdf(htmlContent, filename) {
    let browser;
    try {
      console.log(`[Pdf Engine] Generating real PDF: ${filename}...`);
      
      browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });

      const page = await browser.newPage();
      
      // Set viewport for A4 consistency
      await page.setViewport({ width: 1240, height: 1754 });

      // Load HTML content
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

      const filePath = path.join(this.storageDir, filename);

      // Generate PDF in A4 format
      await page.pdf({
        path: filePath,
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '20mm',
          bottom: '20mm',
          left: '20mm'
        }
      });

      console.log(`[Pdf Engine] PDF successfully saved to: ${filePath}`);
      return filePath;
    } catch (error) {
      console.error("[Pdf Engine] Error generating PDF:", error);
      throw error;
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }
}

module.exports = new PdfService();
