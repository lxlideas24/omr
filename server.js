import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Parser } from 'json2csv';
import fs from 'fs';
import path from 'path';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// Increase payload limits for handling large uploads
app.use(cors());
app.use(express.json({ 
  limit: '50mb',
  // Increase timeout for large payloads
  type: 'application/json'
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: '50mb',
  // Increase timeout for large payloads
  parameterLimit: 50000
}));

// Serve static files from the React app build
const clientDistPath = path.join(path.resolve(), 'client', 'dist');
app.use(express.static(clientDistPath));

// Configure multer with increased limits for large file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file limit
    files: 500, // Increase file limit to 500 files
    fieldSize: 10 * 1024 * 1024 // 10MB field size limit
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === 'image/jpeg' ||
      file.mimetype === 'image/jpg' ||
      file.mimetype === 'image/png' ||
      file.mimetype === 'image/webp'
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only .jpg, .jpeg, .png, .webp files are allowed!'));
    }
  },
});

// Google Generative AI configuration with your API key from environment variables
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyD1nXLO8D-rC7YlTG_1cUDTeheubKRouHE';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Define available models with their capabilities
const AVAILABLE_MODELS = [
  { name: "gemini-2.5-flash", description: "Latest flash model (recommended)" },
  { name: "gemini-2.0-flash", description: "Previous flash model" },
  { name: "gemini-2.5-flash-lite", description: "Lightweight flash model" },
  { name: "gemini-2.0-flash-lite", description: "Previous lightweight flash model" },
  { name: "gemini-2.5-pro", description: "Pro model (more capable but slower)" },
  { name: "gemini-2.0-flash-exp", description: "Experimental flash model" }
];

// Track model usage and rate limits
const modelUsage = new Map();

// Get the preferred model from environment variables or default to gemini-2.5-flash
const PREFERRED_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

// Update model usage tracking
function updateModelUsage(modelName, success = true) {
  if (!modelUsage.has(modelName)) {
    modelUsage.set(modelName, { success: 0, failure: 0 });
  }
  
  const usage = modelUsage.get(modelName);
  if (success) {
    usage.success += 1;
  } else {
    usage.failure += 1;
  }
}

// Get model with best availability
function getModelWithBestAvailability() {
  // Sort models by success rate (success / (success + failure))
  const modelsWithRates = AVAILABLE_MODELS.map(model => {
    const usage = modelUsage.get(model.name) || { success: 0, failure: 0 };
    const total = usage.success + usage.failure;
    const successRate = total > 0 ? usage.success / total : 1;
    return { ...model, successRate, total };
  });
  
  // Sort by success rate (descending) and then by total usage (ascending for tie-breaking)
  modelsWithRates.sort((a, b) => {
    if (b.successRate !== a.successRate) {
      return b.successRate - a.successRate;
    }
    return a.total - b.total;
  });
  
  return modelsWithRates[0].name;
}

// Helper function to encode image to base64
function encodeImageToBase64(buffer) {
  return buffer.toString('base64');
}

// Helper function to extract data from image using Google Gemini with model fallback
async function extractDataFromImage(imageBuffer, filename, mimeType, index, total) {
  // Try models in order of preference
  const modelsToTry = [PREFERRED_MODEL, ...AVAILABLE_MODELS.map(m => m.name).filter(m => m !== PREFERRED_MODEL)];
  
  for (const modelName of modelsToTry) {
    try {
      console.log(`🤖 Trying model: ${modelName} for ${filename}`);
      
      // Get the model
      const model = genAI.getGenerativeModel({ model: modelName });

      // Prepare the prompt with specific focus on OMR sheet number format
      const prompt = `Extract handwritten text from this OMR sheet and return ONLY a valid JSON object with these exact keys:
{ "student_name": "", "school_name": "", "school_branch": "", "email_id": "", "mobile_number": "", "omr_sheet_number": "" }

Special Instructions:
- Extract only the handwritten text values from the OMR sheet
- For omr_sheet_number, look for formats like "SB15-018513" (letter-letter-digit-digit followed by a hyphen and more digits)
- Return ONLY valid JSON, no other text or explanations
- If a field is not found, leave it as an empty string
- Do not include any markdown formatting
- Pay special attention to the OMR sheet number as it's critical for identification`;

      // Create image part
      const imagePart = {
        inlineData: {
          data: encodeImageToBase64(imageBuffer),
          mimeType: mimeType,
        },
      };

      // Generate content using the correct API structure
      const result = await model.generateContent({
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              imagePart
            ]
          }
        ]
      });
      
      const response = await result.response;
      const text = response.text();
      
      // Clean and parse the response
      let cleanedText = text.replace(/```json|```/g, '').trim();
      
      // Try to parse as JSON
      try {
        const jsonData = JSON.parse(cleanedText);
        console.log(`✅ Processed ${index + 1}/${total}: ${filename} (using ${modelName})`);
        updateModelUsage(modelName, true);
        return {
          ...jsonData,
          filename: filename,
          model_used: modelName
        };
      } catch (parseError) {
        console.warn(`⚠️  Failed to parse response as JSON from ${modelName}:`, cleanedText);
        updateModelUsage(modelName, false);
        // Continue to next model
        continue;
      }
    } catch (error) {
      console.warn(`⚠️  Error with model ${modelName} for ${filename}:`, error.message);
      updateModelUsage(modelName, false);
      
      // Check if it's a rate limit error
      if (error.message.includes('429') || error.message.includes('quota') || error.message.includes('limit')) {
        console.log(`🔄 Rate limit hit for ${modelName}, trying alternative model`);
      }
      
      // Continue to next model
      continue;
    }
  }
  
  // If all models fail, return empty object with filename
  console.error(`❌ All models failed for ${filename}`);
  return {
    student_name: "",
    school_name: "",
    school_branch: "",
    email_id: "",
    mobile_number: "",
    omr_sheet_number: "",
    filename: filename,
    model_used: "none"
  };
}

// Process images with improved parallel processing and model fallback
async function processImagesWithConcurrency(files, concurrencyLimit = 5) {
  const results = [];
  const errors = [];
  const warnings = [];
  const total = files.length;
  
  console.log(`🚀 Starting parallel processing of ${total} files with concurrency limit of ${concurrencyLimit}`);
  
  // Process files in batches based on concurrency limit
  for (let i = 0; i < total; i += concurrencyLimit) {
    const batch = files.slice(i, i + concurrencyLimit);
    const batchNumber = Math.floor(i/concurrencyLimit) + 1;
    const totalBatches = Math.ceil(total/concurrencyLimit);
    console.log(`📦 Processing batch ${batchNumber}/${totalBatches} (${batch.length} files)`);
    
    const batchPromises = batch.map(async (file, index) => {
      try {
        const globalIndex = i + index;
        console.log(`🔄 Starting processing of file ${globalIndex + 1}/${total}: ${file.originalname}`);
        
        // Extract data from image with model fallback
        const extractedData = await extractDataFromImage(file.buffer, file.originalname, file.mimetype, globalIndex, total);
        
        return {
          status: 'success',
          data: extractedData,
          index: globalIndex
        };
      } catch (error) {
        const globalIndex = i + index;
        console.error(`❌ Error processing file ${globalIndex + 1}/${total}: ${file.originalname}`, error.message);
        return {
          status: 'error',
          error: error.message,
          filename: file.originalname,
          index: globalIndex
        };
      }
    });
    
    // Wait for all promises in the batch to resolve
    const batchResults = await Promise.all(batchPromises);
    
    // Add results to overall results array
    batchResults.forEach(result => {
      if (result.status === 'success') {
        results[result.index] = result.data;
      } else {
        errors.push({
          filename: result.filename,
          error: result.error,
          index: result.index
        });
      }
    });
  }
  
  console.log(`🏁 Processing complete: ${results.filter(r => r !== undefined).length} successful, ${errors.length} errors`);
  return { results, errors, warnings };
}

// API endpoint for extracting data from OMR images
app.post('/api/extract', upload.array('files', 500), async (req, res) => {
  try {
    // Set proper headers
    res.setHeader('Content-Type', 'application/json');
    
    // Increase timeout for this endpoint
    req.setTimeout(10 * 60 * 1000); // 10 minutes
    
    console.log('📥 /api/extract endpoint called');
    console.log(`📦 Running on ${isVercel ? 'Vercel' : 'Local'} environment`);
    
    if (!req.files || req.files.length === 0) {
      console.log('❌ No files uploaded');
      return res.status(400).json({ error: 'No files uploaded' });
    }
    
    console.log(`📥 Received ${req.files.length} files for processing`);
    
    // For Vercel deployments, reduce batch size to avoid timeouts
    const batchSize = isVercel ? 25 : 100;
    if (req.files.length > batchSize) {
      console.log(`⚠️  Large batch detected (${req.files.length} files), recommending smaller batches for ${isVercel ? 'Vercel' : 'Local'} deployment`);
    }
    
    // Process images with improved parallel processing and model fallback
    const { results, errors, warnings } = await processImagesWithConcurrency(req.files, 5);
    
    // Filter out undefined results
    const validResults = results.filter(result => result !== undefined);
    
    const response = {
      results: validResults,
      errors: errors,
      totalCount: req.files.length,
      successCount: validResults.length,
      errorCount: errors.length
    };
    
    // Add warnings if any
    if (warnings.length > 0) {
      response.warnings = warnings;
    }
    
    console.log(`✅ Sending response with ${validResults.length} successful and ${errors.length} failed results`);
    res.json(response);
  } catch (error) {
    console.error('❌ Error in /api/extract:', error);
    
    // Ensure we always send JSON response
    if (!res.headersSent) {
      res.status(500).json({ 
        error: 'Internal server error during processing',
        message: isVercel ? 'Processing may have timed out. Try uploading fewer files at a time.' : error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }
});

// API endpoint for exporting data to CSV
app.post('/api/export-csv', (req, res) => {
  try {
    const { data } = req.body;
    
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: 'Invalid data format' });
    }
    
    // Define CSV fields
    const fields = ['student_name', 'school_name', 'school_branch', 'email_id', 'mobile_number', 'omr_sheet_number', 'filename', 'model_used'];
    const opts = { fields };
    
    // Create CSV
    const parser = new Parser(opts);
    const csv = parser.parse(data);
    
    // Send CSV as response
    res.header('Content-Type', 'text/csv');
    res.attachment('omr-data.csv');
    res.send(csv);
  } catch (error) {
    console.error('Error exporting CSV:', error);
    res.status(500).json({ error: 'Failed to generate CSV' });
  }
});

// API endpoint to get available models and usage stats
app.get('/api/models', (req, res) => {
  const modelStats = AVAILABLE_MODELS.map(model => {
    const usage = modelUsage.get(model.name) || { success: 0, failure: 0 };
    const total = usage.success + usage.failure;
    const successRate = total > 0 ? (usage.success / total * 100).toFixed(1) : 100;
    return {
      ...model,
      usage: {
        success: usage.success,
        failure: usage.failure,
        total: total,
        success_rate: `${successRate}%`
      }
    };
  });
  
  res.json({
    available_models: modelStats,
    current_model: PREFERRED_MODEL,
    best_available_model: getModelWithBestAvailability()
  });
});

// API endpoint to update the preferred model (for testing)
app.post('/api/set-model', (req, res) => {
  const { model } = req.body;
  if (model && AVAILABLE_MODELS.some(m => m.name === model)) {
    // In a real application, you would persist this setting
    // For now, we'll just log it
    console.log(`Model preference updated to: ${model}`);
    res.json({ success: true, message: `Model set to ${model}` });
  } else {
    res.status(400).json({ 
      success: false, 
      message: 'Invalid model specified',
      available_models: AVAILABLE_MODELS.map(m => m.name)
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'OMR Data Extractor API is running!' });
});

// Serve the React frontend (for production)
app.get('*', (req, res) => {
  const indexPath = path.join(clientDistPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    // Fallback if index.html doesn't exist
    res.json({ 
      message: 'OMR Data Extractor API is running!', 
      status: 'OK',
      note: 'Frontend files may not be built yet. Run "npm run build" to build the frontend.'
    });
  }
});

// For Vercel, we need to export the app
export default app;

// Start server only when not in Vercel environment
if (!process.env.VERCEL) {
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`🔗 API Endpoint: http://localhost:${PORT}/api/extract`);
    console.log(`💡 Frontend: http://localhost:${PORT}`);
  });
  
  // Increase server timeout
  server.setTimeout(10 * 60 * 1000); // 10 minutes
}