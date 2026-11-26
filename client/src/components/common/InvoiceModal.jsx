import React from 'react';
import Modal from './Modal';
import Badge from './Badge';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Download, Printer, CheckCircle, CreditCard } from 'lucide-react';

const InvoiceModal = ({ isOpen, onClose, invoice, onRecordPaymentClick }) => {
  if (!invoice) return null;

  const downloadPDF = () => {
    try {
      const doc = new jsPDF();

      // Header Brand
      doc.setFontSize(22);
      doc.setTextColor(12, 135, 235); // Brand Blue
      doc.text('LaundryLoop', 14, 22);

      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text('Premium Laundry & Dry Cleaning Management SaaS', 14, 28);
      doc.text('GSTIN: 29ABCDE1234F1Z5 | Support: +91 98765 43210', 14, 33);

      // Invoice Meta
      doc.setFontSize(16);
      doc.setTextColor(20);
      doc.text('TAX INVOICE', 140, 22);

      doc.setFontSize(10);
      doc.setTextColor(80);
      doc.text(`Invoice No: ${invoice.invoiceNumber}`, 140, 29);
      doc.text(`Date: ${new Date(invoice.invoiceDate || invoice.createdAt).toLocaleDateString()}`, 140, 35);
      doc.text(`Status: ${invoice.paymentStatus}`, 140, 41);

      // Divider line
      doc.setDrawColor(220, 230, 240);
      doc.line(14, 46, 196, 46);

      // Billed To
      doc.setFontSize(11);
      doc.setTextColor(30);
      doc.text('Billed To:', 14, 54);
      doc.setFontSize(10);
      doc.setTextColor(70);
      doc.text(`${invoice.customerDetails?.name || invoice.customer?.name || 'Customer'}`, 14, 60);
      doc.text(`Phone: ${invoice.customerDetails?.phone || invoice.customer?.phone || 'N/A'}`, 14, 65);
      doc.text(`Address: ${invoice.customerDetails?.address?.street || 'Standard Delivery Address'}`, 14, 70);

      // Items Table
      const tableRows = (invoice.items || []).map((item, index) => [
        index + 1,
        item.description || 'Laundry Service',
        item.quantity || 1,
        `Rs. ${item.rate || 0}`,
        `Rs. ${item.amount || (item.rate * item.quantity)}`
      ]);

      doc.autoTable({
        startY: 78,
        head: [['#', 'Description', 'Qty', 'Unit Price', 'Amount']],
        body: tableRows,
        theme: 'striped',
        headStyles: { fillColor: [12, 135, 235], textColor: [255, 255, 255], fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 3.5 },
      });

      const finalY = doc.lastAutoTable.finalY + 8;

      // Summary
      doc.setFontSize(10);
      doc.setTextColor(70);
      doc.text(`Subtotal:`, 130, finalY);
      doc.text(`Rs. ${invoice.subtotal}`, 175, finalY, { align: 'right' });

      doc.text(`GST (18%):`, 130, finalY + 6);
      doc.text(`Rs. ${invoice.taxAmount}`, 175, finalY + 6, { align: 'right' });

      if (invoice.expressSurcharge > 0) {
        doc.text(`Express Surcharge:`, 130, finalY + 12);
        doc.text(`Rs. ${invoice.expressSurcharge}`, 175, finalY + 12, { align: 'right' });
      }

      if (invoice.discountAmount > 0) {
        doc.text(`Discount:`, 130, finalY + 18);
        doc.text(`- Rs. ${invoice.discountAmount}`, 175, finalY + 18, { align: 'right' });
      }

      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.setFont(undefined, 'bold');
      doc.text(`Total Payable:`, 130, finalY + 26);
      doc.text(`Rs. ${invoice.totalAmount}`, 175, finalY + 26, { align: 'right' });

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(`Paid: Rs. ${invoice.paidAmount || 0}`, 130, finalY + 32);
      doc.text(`Balance Due: Rs. ${invoice.balanceDue || 0}`, 130, finalY + 37);

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(140);
      doc.text('Thank you for choosing LaundryLoop. We care for your clothes like our own!', 14, 280);

      doc.save(`Invoice_${invoice.invoiceNumber}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Invoice: ${invoice.invoiceNumber}`} maxWidth="max-w-2xl">
      <div className="space-y-6">
        {/* Header Details */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-200">
          <div>
            <span className="text-xs font-semibold text-brand-600 uppercase tracking-wider">Billed To</span>
            <h4 className="text-base font-bold text-slate-900 mt-1">
              {invoice.customerDetails?.name || invoice.customer?.name}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {invoice.customerDetails?.phone || invoice.customer?.phone}
            </p>
            <p className="text-xs text-slate-500 mt-0.5 max-w-xs">
              {invoice.customerDetails?.address?.street || 'Standard Delivery Address'}
            </p>
          </div>

          <div className="sm:text-right">
            <span className="text-xs text-slate-400 block">Payment Status</span>
            <div className="mt-1">
              <Badge variant={invoice.paymentStatus}>{invoice.paymentStatus}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Date: {new Date(invoice.invoiceDate || invoice.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Item & Service</th>
                <th className="py-3 px-3 text-center">Qty</th>
                <th className="py-3 px-3 text-right">Rate</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(invoice.items || []).map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-medium text-slate-800">{item.description}</td>
                  <td className="py-3 px-3 text-center text-slate-600">{item.quantity}</td>
                  <td className="py-3 px-3 text-right text-slate-600">₹{item.rate}</td>
                  <td className="py-3 px-4 text-right font-semibold text-slate-900">₹{item.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Calculation Breakdown */}
        <div className="flex flex-col items-end space-y-1.5 text-sm pt-2">
          <div className="flex justify-between w-64 text-slate-600">
            <span>Subtotal:</span>
            <span>₹{invoice.subtotal}</span>
          </div>
          <div className="flex justify-between w-64 text-slate-600">
            <span>Tax (18% GST):</span>
            <span>₹{invoice.taxAmount}</span>
          </div>
          {invoice.expressSurcharge > 0 && (
            <div className="flex justify-between w-64 text-amber-600 font-medium">
              <span>Express Surcharge:</span>
              <span>₹{invoice.expressSurcharge}</span>
            </div>
          )}
          {invoice.deliveryFee > 0 && (
            <div className="flex justify-between w-64 text-slate-600">
              <span>Delivery Charges:</span>
              <span>₹{invoice.deliveryFee}</span>
            </div>
          )}
          {invoice.discountAmount > 0 && (
            <div className="flex justify-between w-64 text-emerald-600 font-medium">
              <span>Discount Applied:</span>
              <span>-₹{invoice.discountAmount}</span>
            </div>
          )}
          <div className="flex justify-between w-64 pt-2 border-t border-slate-200 text-base font-extrabold text-slate-900">
            <span>Total Payable:</span>
            <span className="text-brand-600">₹{invoice.totalAmount}</span>
          </div>
          <div className="flex justify-between w-64 text-xs text-slate-500 pt-1">
            <span>Paid: ₹{invoice.paidAmount || 0}</span>
            <span className="font-semibold text-rose-600">Due: ₹{invoice.balanceDue || 0}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            onClick={downloadPDF}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>

          {invoice.paymentStatus !== 'Paid' && onRecordPaymentClick && (
            <button
              onClick={() => {
                onClose();
                onRecordPaymentClick(invoice);
              }}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
            >
              <CreditCard className="w-4 h-4" />
              Collect / Record Payment
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default InvoiceModal;
