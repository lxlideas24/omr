import React, { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {
  const [files, setFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState([]);
  const [errors, setErrors] = useState([]);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState('');
  const [processedCount, setProcessedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [availableModels, setAvailableModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const [modelWarnings, setModelWarnings] = useState([]);
  const [uploadStatus, setUploadStatus] = useState(''); // For large upload feedback
  const fileInputRef = useRef(null);

  // Fetch available models on component mount
  useEffect(() => {
    fetch('/api/models')
      .then(response => response.json())
      .then(data => {
        setAvailableModels(data.available_models);
        setSelectedModel(data.current_model);
      })
      .catch(error => {
        console.error('Error fetching models:', error);
        // Set default models if API fails
        setAvailableModels([
          { name: "gemini-2.5-flash", description: "Latest flash model (recommended)" },
          { name: "gemini-2.0-flash", description: "Previous flash model" },
          { name: "gemini-2.5-flash-lite", description: "Lightweight flash model" },
          { name: "gemini-2.0-flash-lite", description: "Previous lightweight flash model" },
          { name: "gemini-2.5-pro", description: "Pro model (more capable but slower)" }
        ]);
      });
  }, []);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    
    // Warn user about large uploads
    if (selectedFiles.length > 50) {
      const confirmLargeUpload = window.confirm(
        `You are uploading ${selectedFiles.length} files. This may take a while and could potentially cause timeout issues. Do you want to continue?`
      );
      
      if (!confirmLargeUpload) {
        return;
      }
    }
    
    setFiles(selectedFiles);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files);
    
    // Warn user about large uploads
    if (droppedFiles.length > 50) {
      const confirmLargeUpload = window.confirm(
        `You are uploading ${droppedFiles.length} files. This may take a while and could potentially cause timeout issues. Do you want to continue?`
      );
      
      if (!confirmLargeUpload) {
        return;
      }
    }
    
    setFiles(droppedFiles);
  };

  const handleModelChange = (e) => {
    setSelectedModel(e.target.value);
  };

  const processFiles = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setResults([]);
    setErrors([]);
    setModelWarnings([]);
    setProgress(0);
    setCurrentFile('');
    setProcessedCount(0);
    setTotalCount(files.length);
    setUploadStatus('');

    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    try {
      setUploadStatus('Uploading files...');
      
      // Use AbortController for timeout handling
      const controller = new AbortController();
      // Shorter timeout for Vercel deployments
      const timeoutMs = window.location.hostname.includes('vercel.app') ? 5 * 60 * 1000 : 10 * 60 * 1000;
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      
      const response = await fetch('/api/extract', {
        method: 'POST',
        body: formData,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      setUploadStatus('Processing images...');
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.indexOf('application/json') !== -1) {
        const data = await response.json();
        
        if (response.ok) {
          setResults(data.results);
          setErrors(data.errors || []);
          setProgress(100);
          setProcessedCount(data.successCount);
          setTotalCount(data.totalCount);
          
          // Check for model warnings
          if (data.warnings && data.warnings.length > 0) {
            setModelWarnings(data.warnings);
          }
          
          setUploadStatus('Processing complete!');
        } else {
          setErrors([{ filename: 'Processing', error: data.error || 'Failed to process files' }]);
          setUploadStatus('Processing failed: ' + (data.error || 'Unknown error'));
        }
      } else {
        // Handle non-JSON responses (likely error messages)
        const text = await response.text();
        console.error('Non-JSON response:', text);
        
        // Check if it's a Vercel timeout error
        if (text.includes('timeout') || text.includes('TIMEOUT') || response.status === 504 || response.status === 502) {
          setErrors([{ filename: 'Server', error: 'Server timeout. Try uploading fewer files at a time (25 or less for Vercel).' }]);
          setUploadStatus('Server timeout - try smaller batches');
        } else {
          setErrors([{ filename: 'Server', error: `Server error: ${text.substring(0, 200)}${text.length > 200 ? '...' : ''}` }]);
          setUploadStatus('Server error: Check console for details');
        }
      }
    } catch (error) {
      console.error('Network error:', error);
      if (error.name === 'AbortError') {
        setErrors([{ filename: 'Network', error: 'Request timed out. For Vercel deployments, try uploading 25 files or fewer at a time.' }]);
        setUploadStatus('Request timed out - try smaller batches');
      } else {
        setErrors([{ filename: 'Network', error: 'Network error: ' + error.message }]);
        setUploadStatus('Network error: ' + error.message);
      }
    } finally {
      setIsProcessing(false);
      setCurrentFile('');
      
      // Clear upload status after 5 seconds
      setTimeout(() => {
        setUploadStatus('');
      }, 5000);
    }
  };

  const downloadCSV = async () => {
    try {
      const response = await fetch('/api/export-csv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: results }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'omr-data.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        alert('Failed to download CSV');
      }
    } catch (error) {
      alert('Error downloading CSV: ' + error.message);
    }
  };

  const clearAll = () => {
    setFiles([]);
    setResults([]);
    setErrors([]);
    setModelWarnings([]);
    setProgress(0);
    setCurrentFile('');
    setProcessedCount(0);
    setTotalCount(0);
    setUploadStatus('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
              AI OMR Data Extractor
            </span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upload OMR sheets with handwritten data and extract information automatically using AI
          </p>
        </div>

        {/* Model Selection */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Model Configuration</h2>
          <div className="flex flex-wrap items-center gap-4">
            <label className="font-medium text-gray-700">AI Model:</label>
            <select 
              value={selectedModel} 
              onChange={handleModelChange}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isProcessing}
            >
              {availableModels.map((model) => (
                <option key={model.name} value={model.name}>
                  {model.name} {model.description ? ` - ${model.description}` : ''}
                </option>
              ))}
            </select>
            <div className="text-sm text-gray-500">
              Select different models if you're experiencing processing errors
            </div>
          </div>
        </div>

        {/* Model Warnings */}
        {modelWarnings.length > 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <i className="fas fa-exclamation-triangle text-yellow-400"></i>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">Model Warnings</h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <ul className="list-disc pl-5 space-y-1">
                    {modelWarnings.map((warning, index) => (
                      <li key={index}>{warning}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <div 
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
              files.length > 0 
                ? 'border-green-500 bg-green-50' 
                : 'border-blue-300 hover:border-blue-500 hover:bg-blue-50'
            }`}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              className="hidden"
            />
            
            <div className="flex flex-col items-center justify-center">
              <div className="bg-blue-100 rounded-full p-4 mb-4">
                <i className="fas fa-cloud-upload-alt text-3xl text-blue-600"></i>
              </div>
              
              {files.length > 0 ? (
                <div>
                  <p className="text-lg font-medium text-gray-900 mb-1">
                    {files.length} file(s) selected
                  </p>
                  <p className="text-sm text-gray-500">
                    Click to change files
                  </p>
                  {files.length > 50 && (
                    <p className="text-xs text-yellow-600 mt-2">
                      <i className="fas fa-exclamation-triangle mr-1"></i>
                      Large upload detected. Processing may take several minutes.
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-lg font-medium text-gray-900 mb-1">
                    Drag & drop OMR images here
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    or click to browse files
                  </p>
                  <p className="text-xs text-gray-400">
                    Supports JPG, JPEG, PNG, WEBP (Max 500 files)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Upload Status */}
          {uploadStatus && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg text-center">
              <p className="text-blue-800 font-medium">{uploadStatus}</p>
            </div>
          )}

          {/* Progress Bar with Numbers and Success Count */}
          {isProcessing && (
            <div className="mt-6">
              {/* Success Count Display */}
              <div className="flex justify-between items-center mb-2">
                <div className="text-sm font-medium text-green-700 bg-green-100 px-3 py-1 rounded-full">
                  <i className="fas fa-check-circle mr-2"></i>
                  Successfully Processed: {processedCount}/{totalCount}
                </div>
                <div className="text-sm text-gray-500">
                  {Math.round((processedCount / totalCount) * 100) || 0}% Complete
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-blue-700">
                  {currentFile || 'Processing files...'}
                </span>
                <span className="text-sm font-medium text-blue-700">
                  {processedCount}/{totalCount} ({progress}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-gradient-to-r from-blue-600 to-purple-600 h-2.5 rounded-full transition-all duration-300 ease-out" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 mt-6 justify-center">
            <button
              onClick={processFiles}
              disabled={files.length === 0 || isProcessing}
              className={`px-6 py-3 rounded-lg font-medium text-white transition-all duration-300 flex items-center ${
                files.length === 0 || isProcessing
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
              }`}
            >
              {isProcessing ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Processing...
                </>
              ) : (
                <>
                  <i className="fas fa-cogs mr-2"></i>
                  Extract Data
                </>
              )}
            </button>
            
            {results.length > 0 && (
              <button
                onClick={downloadCSV}
                className="px-6 py-3 rounded-lg font-medium text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center"
              >
                <i className="fas fa-download mr-2"></i>
                Download CSV
              </button>
            )}
            
            {(files.length > 0 || results.length > 0 || errors.length > 0) && (
              <button
                onClick={clearAll}
                className="px-6 py-3 rounded-lg font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 shadow transition-all duration-300 flex items-center"
              >
                <i className="fas fa-trash-alt mr-2"></i>
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Results Section */}
        {(results.length > 0 || errors.length > 0) && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Results</h2>
            
            {/* Summary with Success Count */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="text-blue-800 font-bold text-2xl">{files.length}</div>
                <div className="text-blue-600">Total Files</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="text-green-800 font-bold text-2xl">{results.length}</div>
                <div className="text-green-600">Successfully Processed</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <div className="text-red-800 font-bold text-2xl">{errors.length}</div>
                <div className="text-red-600">Errors</div>
              </div>
            </div>

            {/* Results Table */}
            {results.length > 0 && (
              <div className="overflow-x-auto mb-8">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">School</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Branch</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobile</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">OMR Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Model Used</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {results.map((result, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 max-w-xs truncate" title={result.filename}>
                          {result.filename}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {result.student_name || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {result.school_name || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {result.school_branch || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {result.email_id || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {result.mobile_number || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {result.omr_sheet_number || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {result.model_used || 'unknown'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Errors */}
            {errors.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-medium text-red-800 mb-3">Failed Files</h3>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <ul className="list-disc pl-5 space-y-2">
                    {errors.map((error, index) => (
                      <li key={index} className="text-red-700">
                        <span className="font-medium">{error.filename || 'Unknown file'}:</span> Processing failed
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">How to Use</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-start">
              <div className="bg-blue-100 rounded-full p-3 mr-4">
                <span className="text-blue-800 font-bold">1</span>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-1">Upload Images</h3>
                <p className="text-gray-600 text-sm">Drag & drop or select multiple OMR sheet images (up to 500 files)</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-purple-100 rounded-full p-3 mr-4">
                <span className="text-purple-800 font-bold">2</span>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-1">Process Data</h3>
                <p className="text-gray-600 text-sm">Click "Extract Data" to process all images with AI</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-green-100 rounded-full p-3 mr-4">
                <span className="text-green-800 font-bold">3</span>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-1">Download CSV</h3>
                <p className="text-gray-600 text-sm">Download all extracted data as a CSV file</p>
              </div>
            </div>
          </div>
          
          {/* Large Upload Tips */}
          {files.length > 50 && (
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h3 className="font-bold text-yellow-800 mb-2">
                <i className="fas fa-info-circle mr-2"></i>
                Large Upload Tips
              </h3>
              <ul className="list-disc pl-5 text-yellow-700 space-y-1">
                <li>Large uploads may take several minutes to process</li>
                <li>If you experience timeouts, try uploading files in smaller batches (50 or fewer at a time)</li>
                <li>Processing will continue in the background even if the connection appears to time out</li>
                <li>You can safely close and reopen the browser to check results later</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;