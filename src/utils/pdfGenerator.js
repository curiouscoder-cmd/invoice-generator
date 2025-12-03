import jsPDF from 'jspdf'
import 'jspdf-autotable'

export function generatePDF(formData, invoiceType) {
  const doc = new jsPDF()
  
  // Calculate totals
  const subtotal = formData.items.reduce((sum, item) => {
    return sum + (parseFloat(item.price) || 0)
  }, 0)
  
  const cgst = invoiceType === 'domestic' ? subtotal * 0.09 : 0
  const sgst = invoiceType === 'domestic' ? subtotal * 0.09 : 0
  const grandTotal = subtotal + cgst + sgst
  
  // Set font
  doc.setFont('helvetica')
  
  // Company Header
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(formData.companyName, 105, 15, { align: 'center' })
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const companyAddress = `${formData.companyAddress}, ${formData.companyCity}, ${formData.companyPincode}`
  doc.text(companyAddress, 105, 22, { align: 'center' })
  
  // Invoice Title
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(invoiceType === 'domestic' ? 'TAX INVOICE' : 'INVOICE', 105, 35, { align: 'center' })
  
  // Invoice Details Table (Left Side)
  const invoiceDetailsLeft = [
    ['Invoice No.', formData.invoiceNumber],
    ['Date of Invoice', formatDate(formData.invoiceDate)],
    ['Period', formData.period]
  ]
  
  if (invoiceType === 'international') {
    invoiceDetailsLeft.push(['LUT ARN No', formData.lutArn])
  }
  
  // Invoice Details Table (Right Side)
  const invoiceDetailsRight = []
  
  if (invoiceType === 'domestic') {
    invoiceDetailsRight.push(
      ['Place of Supply', formData.placeOfSupply],
      ['State', formData.state],
      ['GSTIN', formData.gstin],
      ['PAN', formData.pan]
    )
  } else {
    invoiceDetailsRight.push(['PAN', formData.pan])
  }
  
  // Draw invoice details tables
  doc.autoTable({
    startY: 42,
    head: [],
    body: invoiceDetailsLeft,
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 35 },
      1: { cellWidth: 55 }
    },
    margin: { left: 14, right: 105 }
  })
  
  doc.autoTable({
    startY: 42,
    head: [],
    body: invoiceDetailsRight,
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 35 },
      1: { cellWidth: 55 }
    },
    margin: { left: 105, right: 14 }
  })
  
  // Client Details
  const clientY = Math.max(doc.lastAutoTable.finalY + 5, 75)
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.setFillColor(255, 255, 0)
  doc.rect(14, clientY, 182, 6, 'F')
  doc.text(`Billed to: ${formData.clientName}`, 16, clientY + 4)
  
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  const clientAddressText = `${formData.clientAddress}, ${formData.clientCity}`
  doc.text(clientAddressText, 14, clientY + 10)
  
  // State and GSTIN
  const stateGstinY = clientY + 16
  doc.autoTable({
    startY: stateGstinY,
    head: [],
    body: [
      ['State : ' + formData.clientState],
      [invoiceType === 'domestic' ? 'GSTIN: ' + (formData.clientGstin || '-') : '']
    ].filter(row => row[0]),
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2 },
    margin: { left: 14, right: 14 }
  })
  
  // Attention To
  if (formData.attentionTo) {
    const attnY = doc.lastAutoTable.finalY + 3
    doc.setFontSize(9)
    doc.text(`Attn: ${formData.attentionTo}`, 14, attnY)
  }
  
  // Line Items Table
  const itemsY = doc.lastAutoTable.finalY + 8
  
  const tableData = formData.items.map((item, index) => [
    index + 1,
    item.specification,
    item.days,
    parseFloat(item.price).toFixed(2),
    item.sacCode,
    parseFloat(item.price).toFixed(2)
  ])
  
  doc.autoTable({
    startY: itemsY,
    head: [['S.No', 'Specification', 'Days', 'Price (INR)', 'SAC Code', 'Taxable Amount (INR)']],
    body: tableData,
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold', lineWidth: 0.5, lineColor: [0, 0, 0] },
    columnStyles: {
      0: { cellWidth: 15, halign: 'center' },
      1: { cellWidth: 70 },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 30, halign: 'right' },
      4: { cellWidth: 25, halign: 'center' },
      5: { cellWidth: 32, halign: 'right' }
    }
  })
  
  // Totals
  const totalsData = [
    ['', '', '', '', 'Total (INR)', subtotal.toFixed(2)]
  ]
  
  if (invoiceType === 'domestic') {
    totalsData.push(
      ['', '', '', '', 'CGST @ 9%', cgst.toFixed(2)],
      ['', '', '', '', 'SGST @ 9%', sgst.toFixed(2)]
    )
  }
  
  totalsData.push(['', '', '', '', 'Grand Total (INR)', grandTotal.toFixed(2)])
  
  doc.autoTable({
    startY: doc.lastAutoTable.finalY,
    head: [],
    body: totalsData,
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2 },
    columnStyles: {
      0: { cellWidth: 15 },
      1: { cellWidth: 70 },
      2: { cellWidth: 20 },
      3: { cellWidth: 30 },
      4: { cellWidth: 25, fontStyle: 'bold', halign: 'right' },
      5: { cellWidth: 32, halign: 'right' }
    }
  })
  
  // E & O.E
  const eoeY = doc.lastAutoTable.finalY + 5
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('E & O.E', 190, eoeY, { align: 'right' })
  
  // Signature Section
  const signY = eoeY + 8
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.setFillColor(255, 255, 0)
  doc.rect(14, signY, 182, 6, 'F')
  doc.text(`For ${formData.companyName}`, 16, signY + 4)
  
  // Footer Terms
  const termsY = signY + 15
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  
  const termsText = `This bill is payable by a/c payee cheque immediately on receipt in favor of "${formData.companyName}". Unless otherwise agreed, overdue bills will attract 18% interest. Any objections to this bill must be raised giving specific reasons within 15 days from the date receipt of this bill. No objection will be entertained thereafter. In case of dispute, only Bangalore court have jurisdiction.`
  
  const splitTerms = doc.splitTextToSize(termsText, 182)
  doc.text(splitTerms, 14, termsY)
  
  // Bank Details using autoTable for proper font rendering
  const bankY = termsY + splitTerms.length * 3 + 5
  
  doc.autoTable({
    startY: bankY,
    head: [],
    body: [[
      { content: 'Bank Details:', styles: { fontStyle: 'bold' } },
      formData.bankName,
      { content: 'Ac holder:', styles: { fontStyle: 'bold' } },
      formData.accountHolder,
      { content: 'Ac/No:', styles: { fontStyle: 'bold' } },
      formData.accountNumber
    ],
    [
      { content: 'IFSC:', styles: { fontStyle: 'bold' } },
      formData.ifscCode,
      { content: 'Branch:', styles: { fontStyle: 'bold' } },
      { content: formData.branch, colSpan: 3 }
    ]],
    theme: 'plain',
    styles: { 
      fontSize: 8, 
      cellPadding: 1,
      fillColor: [255, 255, 0],
      textColor: [0, 0, 0]
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 28 },
      2: { cellWidth: 18 },
      3: { cellWidth: 28 },
      4: { cellWidth: 14 },
      5: { cellWidth: 72 }
    },
    margin: { left: 14, right: 14 }
  })
  
  // Save PDF
  const fileName = `Invoice_${formData.invoiceNumber}_${formData.clientName.replace(/\s+/g, '_')}.pdf`
  doc.save(fileName)
}

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  const day = date.getDate()
  const month = date.getMonth() + 1
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}
