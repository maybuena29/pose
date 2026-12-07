/**
 * POSE. Browser Direct Printing Engine
 * Prints high-resolution photo strips & collages with zero browser header/footer clutter.
 */

import { renderCompositionToCanvas } from './canvasExport';
import { PRINT_SIZES } from './templatesData';

export async function printComposition(options) {
  const canvas = await renderCompositionToCanvas(options);
  const dataUrl = canvas.toDataURL('image/png');
  const chosenPrintSize = PRINT_SIZES.find(p => p.id === options.printSizeId) || PRINT_SIZES[0];

  // Create an invisible iframe for isolated printing
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow.document;
  const pageCss = `
    @page {
      size: ${chosenPrintSize.widthInches}in ${chosenPrintSize.heightInches}in;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      width: 100%;
      height: 100%;
      background: #FFFFFF;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
    }
    img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      display: block;
      margin: auto;
    }
  `;

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>POSE. — Print</title>
        <style>${pageCss}</style>
      </head>
      <body>
        <img id="printImg" src="${dataUrl}" alt="POSE Print" />
      </body>
    </html>
  `);
  doc.close();

  // Wait for image inside iframe to load then trigger print
  iframe.contentWindow.onload = () => {
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      // Remove iframe after print dialog completes
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 3000);
    }, 250);
  };
}
