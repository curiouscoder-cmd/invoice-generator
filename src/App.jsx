import { useState, useEffect } from 'react'
import InvoiceTypeSelector from './components/InvoiceTypeSelector'
import InvoiceForm from './components/InvoiceForm'
import Dashboard from './components/Dashboard'

function App() {
  const [currentPage, setCurrentPage] = useState('home') // 'home', 'form', 'dashboard'
  const [invoiceType, setInvoiceType] = useState('')
  const [invoices, setInvoices] = useState([])

  // Load invoices from localStorage on mount
  useEffect(() => {
    const savedInvoices = localStorage.getItem('invoices')
    if (savedInvoices) {
      setInvoices(JSON.parse(savedInvoices))
    }
  }, [])

  // Save invoices to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('invoices', JSON.stringify(invoices))
  }, [invoices])

  const handleTypeSelect = (type) => {
    setInvoiceType(type)
    setCurrentPage('form')
  }

  const handleBack = () => {
    setCurrentPage('home')
  }

  const handleInvoiceSave = (invoiceData) => {
    const newInvoice = {
      ...invoiceData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      type: invoiceType
    }
    setInvoices(prev => [newInvoice, ...prev])
  }

  const handleDeleteInvoice = (id) => {
    setInvoices(prev => prev.filter(inv => inv.id !== id))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => setCurrentPage('home')}
              className="text-xl font-bold text-gray-800 hover:text-blue-600 transition-colors"
            >
              Invoice Generator
            </button>
            <div className="flex gap-4">
              <button
                onClick={() => setCurrentPage('home')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 'home' || currentPage === 'form'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Create Invoice
              </button>
              <button
                onClick={() => setCurrentPage('dashboard')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 'dashboard'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Dashboard
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {currentPage === 'home' && (
          <InvoiceTypeSelector onSelectType={handleTypeSelect} />
        )}
        {currentPage === 'form' && (
          <InvoiceForm 
            invoiceType={invoiceType} 
            onBack={handleBack} 
            onSave={handleInvoiceSave}
          />
        )}
        {currentPage === 'dashboard' && (
          <Dashboard 
            invoices={invoices} 
            onDeleteInvoice={handleDeleteInvoice}
          />
        )}
      </div>
    </div>
  )
}

export default App
