# Invoice Generator

A simple and elegant invoice generator application that supports both Domestic and International invoice types.

## Features

- **Two Invoice Types**: Domestic and International
- **Simple Form Interface**: Easy-to-use form for entering invoice details
- **PDF Generation**: Generate professional PDF invoices
- **Minimalistic UI**: Clean and modern design using TailwindCSS

## Installation

```bash
npm install
```

## Running the Application

```bash
npm run dev
```

The application will start on `http://localhost:3000`

## Building for Production

```bash
npm run build
```

## Usage

1. Select invoice type (Domestic or International)
2. Fill in the required fields:
   - Company details (name, address, GST/LUT ARN, PAN)
   - Client details (name, address, state, GSTIN)
   - Invoice details (number, date, period)
   - Line items (specification, days, price, SAC code)
3. Click "Generate Invoice" to create a PDF

## Technology Stack

- **React**: UI framework
- **Vite**: Build tool
- **TailwindCSS**: Styling
- **jsPDF**: PDF generation
- **jspdf-autotable**: Table formatting in PDF
