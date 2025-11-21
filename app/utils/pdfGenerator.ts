import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface LedgerEntry {
  date: string
  particulars: string
  vchType: string
  vchNo: string
  debit: number
  credit: number
  balance: number
}

function generateSampleLedgerData(partyName: string): LedgerEntry[] {
  const entries: LedgerEntry[] = []
  let balance = 0

  const startDate = new Date(new Date().getFullYear(), 3, 1)
  const transactions = [
    { particulars: 'Opening Balance', vchType: '', vchNo: '', debit: 50000, credit: 0 },
    { particulars: 'Sales Invoice', vchType: 'Sales', vchNo: 'SI/001', debit: 125000, credit: 0 },
    { particulars: 'Receipt', vchType: 'Receipt', vchNo: 'RC/101', debit: 0, credit: 50000 },
    { particulars: 'Sales Invoice', vchType: 'Sales', vchNo: 'SI/002', debit: 87500, credit: 0 },
    { particulars: 'Sales Return', vchType: 'Credit Note', vchNo: 'CN/001', debit: 0, credit: 5000 },
    { particulars: 'Receipt', vchType: 'Receipt', vchNo: 'RC/102', debit: 0, credit: 100000 },
    { particulars: 'Sales Invoice', vchType: 'Sales', vchNo: 'SI/003', debit: 156000, credit: 0 },
    { particulars: 'Receipt', vchType: 'Receipt', vchNo: 'RC/103', debit: 0, credit: 75000 },
  ]

  transactions.forEach((txn, index) => {
    const date = new Date(startDate)
    date.setDate(date.getDate() + (index * 15))

    balance += txn.debit - txn.credit

    entries.push({
      date: date.toLocaleDateString('en-GB'),
      particulars: txn.particulars,
      vchType: txn.vchType,
      vchNo: txn.vchNo,
      debit: txn.debit,
      credit: txn.credit,
      balance: balance
    })
  })

  return entries
}

export async function generateLedgerPDF(partyName: string): Promise<void> {
  const doc = new jsPDF()

  const pageWidth = doc.internal.pageSize.width
  const currentDate = new Date().toLocaleDateString('en-GB')
  const fyStart = `01/04/${new Date().getFullYear()}`
  const fyEnd = currentDate

  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('Your Company Name', pageWidth / 2, 20, { align: 'center' })

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('123 Business Street, City Name - 123456', pageWidth / 2, 28, { align: 'center' })
  doc.text('Phone: +91-1234567890 | Email: info@yourcompany.com', pageWidth / 2, 34, { align: 'center' })
  doc.text('GSTIN: 29ABCDE1234F1Z5', pageWidth / 2, 40, { align: 'center' })

  doc.setLineWidth(0.5)
  doc.line(15, 43, pageWidth - 15, 43)

  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('LEDGER STATEMENT', pageWidth / 2, 52, { align: 'center' })

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Party Name: ${partyName}`, 15, 62)
  doc.text(`Period: ${fyStart} to ${fyEnd}`, 15, 68)
  doc.text(`Statement Date: ${currentDate}`, pageWidth - 15, 68, { align: 'right' })

  const ledgerData = generateSampleLedgerData(partyName)

  const tableData = ledgerData.map(entry => [
    entry.date,
    entry.particulars,
    entry.vchType,
    entry.vchNo,
    entry.debit > 0 ? entry.debit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-',
    entry.credit > 0 ? entry.credit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-',
    entry.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })
  ])

  const totalDebit = ledgerData.reduce((sum, entry) => sum + entry.debit, 0)
  const totalCredit = ledgerData.reduce((sum, entry) => sum + entry.credit, 0)
  const closingBalance = ledgerData[ledgerData.length - 1].balance

  autoTable(doc, {
    startY: 75,
    head: [['Date', 'Particulars', 'Vch Type', 'Vch No', 'Debit', 'Credit', 'Balance']],
    body: tableData,
    foot: [[
      'Total',
      '',
      '',
      '',
      totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
      totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
      closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })
    ]],
    theme: 'grid',
    headStyles: {
      fillColor: [66, 66, 66],
      textColor: 255,
      fontSize: 9,
      fontStyle: 'bold',
      halign: 'center'
    },
    footStyles: {
      fillColor: [240, 240, 240],
      textColor: 0,
      fontSize: 9,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 8
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 45 },
      2: { cellWidth: 25 },
      3: { cellWidth: 25 },
      4: { halign: 'right', cellWidth: 25 },
      5: { halign: 'right', cellWidth: 25 },
      6: { halign: 'right', cellWidth: 28 }
    },
    margin: { left: 15, right: 15 }
  })

  const finalY = (doc as any).lastAutoTable.finalY + 15

  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text(`Closing Balance: ₹ ${closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })} ${closingBalance >= 0 ? 'Dr' : 'Cr'}`, 15, finalY)

  doc.setFontSize(8)
  doc.setFont('helvetica', 'italic')
  const footerY = doc.internal.pageSize.height - 15
  doc.text('This is a computer-generated statement and does not require a signature.', pageWidth / 2, footerY, { align: 'center' })
  doc.text(`Generated on: ${new Date().toLocaleString('en-GB')}`, pageWidth / 2, footerY + 5, { align: 'center' })

  doc.save(`Ledger_${partyName}.pdf`)

  console.log(`✅ PDF generated: Ledger_${partyName}.pdf`)
}
