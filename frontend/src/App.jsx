import React, { useState, useCallback } from 'react';
// These icons are imported from 'lucide-react', a common icon library for React projects
import { CreditCard, Upload, Loader, AlertCircle, CheckCircle } from 'lucide-react';

// IMPORTANT: This URL MUST match the host and port of your Python Flask backend (app.py)
const API_URL = 'http://127.0.0.1:5000/api/parse'; 

// Default structure for the result state to initialize the UI gracefully
const defaultResult = {
  issuer: null,
  card_last_4: null,
  statement_date: null,
  due_date: null,
  total_balance_due: null,
  currency: null,
  transactions: [],
};

// --- Main Application Component ---
const App = () => {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("No file chosen");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(defaultResult);
  const [isParsed, setIsParsed] = useState(false);

  // Handles file selection from the input
  const handleFileChange = (event) => {
    const selectedFile = event.target.files ? event.target.files[0] : null;
    
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setError(null);
      setIsParsed(false);
      setResults(defaultResult);
    } else {
      setFile(null);
      setFileName("No file chosen");
      // Set error message for non-PDF files
      setError("Please select a valid PDF file."); 
    }
  };

  // Handles the upload and parsing API call
  const handleUpload = useCallback(async () => {
    if (!file) {
      setError("Please choose a PDF file before uploading.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults(defaultResult);
    setIsParsed(false);

    // Prepare the file for sending as multipart/form-data
    const formData = new FormData();
    formData.append('pdfFile', file); // 'pdfFile' must match the key used in app.py: request.files['pdfFile']

    try {
      // API call to the Flask backend
      const response = await fetch(API_URL, {
        method: 'POST',
        // Note: Do NOT set Content-Type header when using FormData; the browser sets it automatically
        body: formData, 
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setResults(data.data);
        setIsParsed(true);
      } else {
        // Handle server-side errors (e.g., file could not be parsed)
        setError(data.message || `API error (${response.status}): Failed to parse statement.`);
      }
    } catch (err) {
      console.error("API Fetch Error:", err);
      // Handle network errors (e.g., backend server is not running)
      setError("Could not connect to the backend server. Please check if the Flask app is running on port 5000.");
    } finally {
      setIsLoading(false);
    }
  }, [file]);
  
  // Helper function to format currency values cleanly
  const formatCurrency = (amount, currency = 'USD') => {
    try {
      // Ensure the amount is treated as a number
      const numericAmount = parseFloat(amount); 
      // Handle the negative sign for display in the transactions table
      const displayAmount = Math.abs(numericAmount); 

      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
      }).format(displayAmount);
    } catch {
      return `${amount} ${currency}`; // Fallback if parsing fails
    }
  };

  // --- UI Component: SummaryCard ---
  const SummaryCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className="flex flex-col items-start p-6 bg-white rounded-xl shadow-lg transition-all hover:shadow-xl border border-gray-100">
      <div className={`p-3 rounded-full ${colorClass} bg-opacity-10 mb-4`}>
        <Icon className={`w-6 h-6 ${colorClass}`} />
      </div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h2 className="text-3xl font-bold text-gray-800 mt-1">{value}</h2>
    </div>
  );
  
  // --- UI Component: TransactionTable ---
  const TransactionTable = () => (
    <div className="bg-white rounded-xl shadow-lg mt-8 overflow-hidden">
      <h3 className="text-xl font-semibold p-4 border-b bg-gray-50 text-gray-800">Recent Transactions</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Merchant</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {results.transactions.map((t, index) => {
              // Determine if the transaction is a credit (payment/refund) or debit (expense)
              const isCredit = t.amount && parseFloat(t.amount) < 0;
              return (
                <tr key={index} className="hover:bg-indigo-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{t.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{t.merchant}</td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold text-right ${isCredit ? 'text-green-600' : 'text-red-600'}`}>
                    {/* Format amount, stripping the sign for display (handled by color) */}
                    {formatCurrency(t.amount, results.currency)} 
                    {isCredit && <span className="ml-2 text-xs font-normal text-green-500">(Credit)</span>}
                  </td>
                </tr>
              )
            })}
            {results.transactions.length === 0 && (
              <tr><td colSpan="3" className="text-center py-6 text-gray-500">No transactions found or extracted.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <header className="flex items-center space-x-4 mb-10 p-6 bg-white rounded-xl shadow-lg border border-indigo-100">
          <CreditCard className="w-8 h-8 text-indigo-600" />
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            Credit Card Statement Parser
          </h1>
        </header>

        {/* Upload Interface */}
        <div className="p-6 bg-white rounded-xl shadow-lg mb-8 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Upload Statement (PDF Only)</h2>
          
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
            
            {/* Custom File Input */}
            <label htmlFor="file-upload" className="flex-1 w-full flex items-center justify-between p-3 border-2 border-dashed border-indigo-300 rounded-lg cursor-pointer transition-colors hover:border-indigo-500 bg-indigo-50/20">
              <span className="text-sm font-medium text-gray-700 truncate max-w-[200px] sm:max-w-none">
                {fileName}
              </span>
              <span className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg shadow-md hover:bg-indigo-700 transition-colors">
                Choose File
              </span>
              <input 
                id="file-upload" 
                type="file" 
                accept="application/pdf" 
                onChange={handleFileChange} 
                className="hidden" 
              />
            </label>
            
            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={!file || isLoading}
              className={`w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 font-bold rounded-lg shadow-lg transition-all duration-200 
                ${file && !isLoading 
                  ? 'bg-green-600 text-white hover:bg-green-700 hover:shadow-xl' 
                  : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`
              }
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Parsing...</span>
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  <span>Upload & Parse</span>
                </>
              )}
            </button>
          </div>
          
          {/* Status Message */}
          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-center">
              <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
          {isParsed && !error && (
            <div className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
              <p className="text-sm font-medium">Parsing successful! Data extracted below.</p>
            </div>
          )}
        </div>
        
        {/* Results Display */}
        {isParsed && (
          <div className="mt-10">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">Extracted Data Summary</h2>
            
            {/* Displaying 4 of the 5 required key data points */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SummaryCard 
                title="Total Balance Due"
                value={formatCurrency(results.total_balance_due, results.currency)}
                icon={CreditCard}
                colorClass="text-indigo-600"
              />
              <SummaryCard 
                title="Payment Due Date"
                value={results.due_date || "N/A"}
                icon={AlertCircle}
                colorClass="text-red-600"
              />
              <SummaryCard 
                title="Card Issuer (Provider)"
                value={results.issuer || "Unknown"}
                icon={CheckCircle}
                colorClass="text-blue-600"
              />
              <SummaryCard 
                title="Statement Date"
                value={results.statement_date || "N/A"}
                icon={AlertCircle}
                colorClass="text-yellow-600"
              />
            </div>
            
            {/* The 5th data point: Transaction List (Transaction Info) */}
            <TransactionTable />
            
            <p className="text-center text-sm text-gray-500 mt-10">
                Data extracted for card ending in **{results.card_last_4}** (Card Last 4 Digits)
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
