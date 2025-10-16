# AI OMR Data Extractor - Project Summary

## Project Overview

This is a complete full-stack web application that extracts handwritten data from OMR sheets using AI and exports the results to CSV. The application allows users to drag and drop multiple images at once, processes them in parallel, and provides downloadable CSV results.

## Technology Stack

### Backend
- **Node.js** with Express.js
- **Google Gemini API** (multiple models supported) for AI processing
- **Multer** for file handling
- **json2csv** for CSV generation

### Frontend
- **React** with Vite
- **TailwindCSS** for styling
- **Font Awesome** for icons

## Key Features Implemented

1. **Multi-Image Upload**
   - Drag and drop interface
   - Support for JPG, JPEG, PNG, WEBP formats
   - Up to 100 images at once
   - File validation

2. **Parallel Processing**
   - Processes images in batches of 5 to optimize performance
   - Progress tracking with numerical indicators
   - Concurrent API calls for faster results

3. **AI Data Extraction**
   - Uses Google Gemini API with multiple model support
   - Extracts 6 key fields from each OMR sheet:
     - Student Name
     - School Name
     - School Branch
     - Email ID
     - Mobile Number
     - OMR Sheet Number (e.g., SB15-018513)

4. **Intelligent Model Switching**
   - Automatic fallback to alternative models when rate limits are reached
   - Model usage statistics tracking for optimization
   - User-selectable preferred model through UI
   - Support for multiple Google Gemini models:
     - gemini-2.5-flash (default, recommended)
     - gemini-2.0-flash
     - gemini-2.5-flash-lite
     - gemini-2.0-flash-lite
     - gemini-2.5-pro
     - gemini-2.0-flash-exp

5. **Results Display**
   - Responsive table view
   - Success/error counters
   - Clear error display with filenames only
   - Model usage information

6. **CSV Export**
   - Download all extracted data as CSV
   - Proper formatting with all fields

7. **Error Handling**
   - Graceful error handling for failed images
   - Clear error messages showing only filenames
   - Automatic retry with alternative models
   - Warning messages when rate limits are encountered

8. **Deployment Ready**
   - Vercel deployment configuration
   - Environment variable support
   - Production-ready build scripts

## Project Structure

```
orm/
├── server.js              # Backend server
├── package.json           # Backend dependencies
├── README.md              # Project documentation
├── DEPLOYMENT.md          # Vercel deployment guide
├── TROUBLESHOOTING.md     # Troubleshooting guide
├── EASY_DEPLOY.md         # Simplified deployment guide
├── SUMMARY.md             # This file
├── vercel.json            # Vercel configuration
├── .env                   # Environment variables (local development)
├── .env.example           # Example environment variables
├── client/                # Frontend React application
│   ├── src/               # React source code
│   ├── public/            # Static assets
│   ├── dist/              # Built frontend files
│   ├── package.json       # Frontend dependencies
│   └── vite.config.js     # Vite configuration
└── sample_omr_images/     # Sample OMR images
```

## How to Run the Application

### Prerequisites
- Node.js (v14 or higher) installed

### Local Development

1. **Install Backend Dependencies:**
   ```bash
   cd /Users/raj/Documents/LXL/orm
   npm install
   ```

2. **Install Frontend Dependencies:**
   ```bash
   cd client
   npm install
   ```

3. **Set up Environment Variables:**
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file to add your Google Gemini API key and preferred model.

4. **Build the Frontend:**
   ```bash
   npm run build
   ```

5. **Start the Backend Server:**
   ```bash
   npm start
   ```

6. **Access the Application:**
   Open your browser and go to `http://localhost:8080`

### Deployment to Vercel

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Log in to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel
   ```

4. **Add Environment Variables:**
   ```bash
   vercel env add GEMINI_API_KEY
   ```
   Enter your API key when prompted. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) if you encounter any issues with environment variables.

## How to Use

1. **Upload Images:**
   - Drag and drop OMR sheet images onto the upload area
   - Or click to select files manually

2. **Select AI Model (Optional):**
   - Choose your preferred Google Gemini model from the dropdown
   - The system will automatically fallback to alternative models if needed

3. **Process Images:**
   - Click "Extract Data" to process all images
   - View progress with numerical indicators (e.g., 5/15 files processed)
   - View results in the table

4. **Download Results:**
   - Click "Download CSV" to get all data in CSV format

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/extract` - Extract data from images
- `POST /api/export-csv` - Export data to CSV
- `GET /api/models` - Get available models and usage statistics

## Environment Variables

- `GEMINI_API_KEY` - Your Google Gemini API key (required)
- `GEMINI_MODEL` - Preferred Google Gemini model (optional, defaults to gemini-2.5-flash)
- `PORT` - Port to run the server on (optional, defaults to 8080)

**Note**: For local development, use the `.env` file. For Vercel deployment, add environment variables through the Vercel dashboard or CLI.

## Security Notes

- The Google Gemini API key should be kept secret
- For local development, the key is stored in the `.env` file
- For production (including Vercel), set the `GEMINI_API_KEY` environment variable through the platform's interface

## Performance Features

- Parallel processing with concurrency control (5 concurrent processes)
- Image preprocessing for better AI results
- Efficient error handling and retry mechanisms
- Responsive UI with loading states and progress indicators
- **Automatic model switching when rate limits are reached**
- **Model usage statistics tracking for optimization**

## Recent Improvements

- **Latest Google Gemini Integration**: Using the cutting-edge gemini-2.5-flash model
- **Enhanced Parallel Processing**: Up to 5 concurrent API calls for faster processing
- **Numerical Progress Indicators**: Clear progress tracking with file counts
- **Vercel Deployment Support**: Ready for cloud deployment with proper configuration
- **Environment Variable Support**: Proper handling of API keys for both local and cloud deployment
- **Better Error Handling**: Improved JSON parsing with fallback mechanisms
- **Correct API Structure**: Updated to use the latest API structure with proper content formatting
- **Automatic Model Switching**: Intelligent fallback to alternative models when rate limits are reached
- **Improved Error Display**: Clear error messages showing only filenames for failed files
- **Model Usage Statistics**: Tracking to optimize model selection

This application is now fully functional and ready to use for extracting handwritten data from OMR sheets, with intelligent model switching capabilities to maximize successful extractions!