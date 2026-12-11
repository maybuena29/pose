/**
 * POSE. Browser Direct Printing Engine
 * Prints high-resolution photo strips & collages with zero browser header/footer clutter.
 */

import { renderCompositionToCanvas, createCanvasPreviewUrl } from './canvasExport';
import { PRINT_SIZES } from './templatesData';

export async function printComposition(options) {
  const canvas = await renderCompositionToCanvas(options);
  const dataUrl = canvas.toDataURL('image/png');
  const previewUrl = await createCanvasPreviewUrl(canvas);
  canvas.width = 0;
  canvas.height = 0;
  const chosenPrintSize = PRINT_SIZES.find(p => p.id === options.printSizeId) || PRINT_SIZES[0];
  const widthInches = Number(chosenPrintSize.widthInches) || 4;
  const heightInches = Number(chosenPrintSize.heightInches) || 6;

  if (!dataUrl.startsWith('data:image/png;base64,')) {
    throw new Error('Invalid print image payload');
  }

  // Create an invisible iframe and populate via safe DOM nodes (no doc.write HTML interpolation)
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');

  const pageCss = `
    @page {
      size: ${widthInches}in ${heightInches}in;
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

  const populateAndPrint = () => {
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    if (!doc || !doc.head || !doc.body || doc.getElementById('printImg')) return;

    doc.title = 'POSE. — Print';
    const styleEl = doc.createElement('style');
    styleEl.textContent = pageCss;
    doc.head.appendChild(styleEl);

    const imgEl = doc.createElement('img');
    imgEl.id = 'printImg';
    imgEl.alt = 'POSE Print';
    imgEl.onload = () => {
      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => {
          if (iframe.parentNode) {
            iframe.parentNode.removeChild(iframe);
          }
        }, 3000);
      }, 250);
    };
    imgEl.src = dataUrl;
    doc.body.appendChild(imgEl);
  };

  iframe.onload = populateAndPrint;
  iframe.src = 'about:blank';
  document.body.appendChild(iframe);
  if (iframe.contentDocument?.readyState === 'complete') {
    populateAndPrint();
  }
  return { previewUrl };
}
