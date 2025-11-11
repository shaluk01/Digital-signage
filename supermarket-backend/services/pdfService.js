// Simple PDF service using PDFKit
const PDFDocument = require('pdfkit');

function createLabelPDF(product) {
  const doc = new PDFDocument({ size: [200, 100] });
  
  doc.fontSize(12).text(product.name, 10, 10);
  doc.fontSize(10).text(`Price: ₹${product.price}`, 10, 30);
  doc.fontSize(8).text(`Exp: ${new Date(product.expiryDate).toLocaleDateString()}`, 10, 45);
  if (product.barcode) {
    doc.fontSize(8).text(`Barcode: ${product.barcode}`, 10, 60);
  }
  
  doc.end();
  return doc;
}

function createReceiptPDF(items) {
  const doc = new PDFDocument();
  
  doc.fontSize(16).text('Receipt', { align: 'center' });
  doc.moveDown();
  
  let total = 0;
  items.forEach(item => {
    const lineTotal = item.price * item.qty;
    total += lineTotal;
    doc.fontSize(10).text(`${item.name} x ${item.qty} = ₹${lineTotal}`);
  });
  
  doc.moveDown();
  doc.fontSize(14).text(`Total: ₹${total.toFixed(2)}`, { align: 'right' });
  doc.moveDown();
  doc.fontSize(8).text(`Date: ${new Date().toLocaleString()}`, { align: 'center' });
  
  doc.end();
  return doc;
}

module.exports = {
  createLabelPDF,
  createReceiptPDF
};
