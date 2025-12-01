import * as XLSX from 'xlsx'

/**
 * Export invoices to Excel format (.xlsx)
 */
export function exportToExcel(invoices) {
  if (invoices.length === 0) {
    alert('No invoices to export')
    return
  }

  // Convert invoices to worksheet data
  const data = invoices.map(invoice => {
    // Calculate totals
    const subtotal = invoice.items?.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0) || 0
    const cgst = invoice.type === 'domestic' ? subtotal * 0.09 : 0
    const sgst = invoice.type === 'domestic' ? subtotal * 0.09 : 0
    const grandTotal = subtotal + cgst + sgst
    const totalDays = invoice.items?.reduce((sum, item) => sum + (parseInt(item.days) || 0), 0) || 0
    const specifications = invoice.items?.map(item => item.specification).join('; ') || ''

    return {
      'Invoice Number': invoice.invoiceNumber || '',
      'Invoice Date': invoice.invoiceDate || '',
      'Invoice Type': invoice.type || '',
      'Company Name': invoice.companyName || '',
      'Company Address': invoice.companyAddress || '',
      'Company City': invoice.companyCity || '',
      'Company Pincode': invoice.companyPincode || '',
      'Company PAN': invoice.pan || '',
      'Company GSTIN': invoice.gstin || '',
      'LUT ARN': invoice.lutArn || '',
      'Client Name': invoice.clientName || '',
      'Client Address': invoice.clientAddress || '',
      'Client City': invoice.clientCity || '',
      'Client State': invoice.clientState || '',
      'Client GSTIN': invoice.clientGstin || '',
      'Attention To': invoice.attentionTo || '',
      'Period': invoice.period || '',
      'Bank Name': invoice.bankName || '',
      'Account Holder': invoice.accountHolder || '',
      'Account Number': invoice.accountNumber || '',
      'IFSC Code': invoice.ifscCode || '',
      'Branch': invoice.branch || '',
      'Item Specifications': specifications,
      'Total Days': totalDays,
      'Subtotal (INR)': subtotal,
      'CGST (INR)': cgst,
      'SGST (INR)': sgst,
      'Grand Total (INR)': grandTotal,
      'Created At': invoice.createdAt ? new Date(invoice.createdAt).toLocaleString() : ''
    }
  })

  // Create workbook and worksheet
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.json_to_sheet(data)

  // Set column widths for better readability
  const columnWidths = [
    { wch: 18 }, // Invoice Number
    { wch: 12 }, // Invoice Date
    { wch: 14 }, // Invoice Type
    { wch: 20 }, // Company Name
    { wch: 25 }, // Company Address
    { wch: 15 }, // Company City
    { wch: 12 }, // Company Pincode
    { wch: 15 }, // Company PAN
    { wch: 18 }, // Company GSTIN
    { wch: 18 }, // LUT ARN
    { wch: 20 }, // Client Name
    { wch: 25 }, // Client Address
    { wch: 15 }, // Client City
    { wch: 15 }, // Client State
    { wch: 18 }, // Client GSTIN
    { wch: 15 }, // Attention To
    { wch: 20 }, // Period
    { wch: 15 }, // Bank Name
    { wch: 18 }, // Account Holder
    { wch: 18 }, // Account Number
    { wch: 15 }, // IFSC Code
    { wch: 15 }, // Branch
    { wch: 30 }, // Item Specifications
    { wch: 10 }, // Total Days
    { wch: 15 }, // Subtotal
    { wch: 12 }, // CGST
    { wch: 12 }, // SGST
    { wch: 15 }, // Grand Total
    { wch: 20 }, // Created At
  ]
  worksheet['!cols'] = columnWidths

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Invoices')

  // Generate filename with date
  const filename = `invoices_export_${new Date().toISOString().split('T')[0]}.xlsx`

  // Download the file
  XLSX.writeFile(workbook, filename)
}

/**
 * Export a single invoice to Excel
 */
export function exportSingleInvoiceToExcel(invoice) {
  exportToExcel([invoice])
}

// Keep CSV export as backup option
export function exportToCSV(invoices) {
  exportToExcel(invoices)
}
