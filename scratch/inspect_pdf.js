import fs from 'fs';
import { PDFDocument } from 'pdf-lib';

async function main() {
  const pdfBytes = fs.readFileSync('public/templates/formulir_inspeksi_keselamatan.pdf');
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();
  console.log('Number of pages:', pages.length);
  for (let i = 0; i < pages.length; i++) {
    const { width, height } = pages[i].getSize();
    console.log(`Page ${i + 1} size: width = ${width}, height = ${height}`);
  }
}

main().catch(console.error);
