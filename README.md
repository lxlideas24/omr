# AI OMR Data Extractor

A full-stack web application that extracts handwritten data from OMR sheets using AI and exports the results to CSV.

## Features

- Drag and drop multiple OMR sheet images (up to 500 files)
- AI-powered data extraction using Google Gemini API
- Support for multiple Gemini models with automatic fallback
- Automatic model switching when rate limits are reached
- Parallel processing for faster results (up to 5 concurrent processes)
- Real-time progress bar with numerical indicators
- Prominent success count display showing processed images in real-time
- Enhanced handling of large batch uploads (100+ images)
- Editable results table
- CSV export functionality
- Responsive UI with TailwindCSS

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Install backend dependencies:
```bash
npm install
```

2. Install frontend dependencies:
```bash
cd client
npm install
```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Google Gemini API Key (required)
GEMINI_API_KEY=your_google_gemini_api_key_here

# Preferred Gemini Model (optional, defaults to gemini-2.5-flash)
GEMINI_MODEL=gemini-2.5-flash

# Port (optional, defaults to 8080)
PORT=8080
```

You can also copy the `.env.example` file:

```bash
cp .env.example .env
```

Then edit the `.env` file to add your Google Gemini API key.

**Note**: For local development, use the `.env` file. For Vercel deployment, add environment variables through the Vercel dashboard or CLI. See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

## Running the Application Locally

1. Start the backend server:
```bash
# From the root directory
npm start
```

2. In a new terminal, start the frontend development server:
```bash
cd client
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

## Deployment to Vercel

This application is ready for deployment to Vercel. See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions or [EASY_DEPLOY.md](EASY_DEPLOY.md) for the simplest deployment process.

### Quick Deployment Steps:

1. Install the Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Log in to your Vercel account:
   ```bash
   vercel login
   ```

3. Deploy the project:
   ```bash
   vercel
   ```

4. Add your Google Gemini API key as an environment variable:
   ```bash
   vercel env add GEMINI_API_KEY
   ```

## API Endpoints

- `POST /api/extract` - Extract data from uploaded images
- `POST /api/export-csv` - Export extracted data to CSV
- `GET /api/models` - Get available models and usage statistics
- `POST /api/set-model` - Set preferred model (for testing)

## Technology Stack

- **Frontend**: React, Vite, TailwindCSS
- **Backend**: Node.js, Express
- **AI**: Google Gemini API (multiple models supported)
- **File Handling**: Multer
- **CSV Generation**: json2csv

## Model Switching and Fallback

The application now supports automatic model switching with fallback functionality:

1. **Multiple Model Support**: The application can use different Google Gemini models
2. **Automatic Fallback**: If the preferred model fails or hits rate limits, the system automatically tries alternative models
3. **Rate Limit Handling**: When a model reaches its limits, the system switches to an alternative model
4. **Model Selection UI**: Users can select their preferred model through the web interface
5. **Usage Statistics**: The system tracks model performance to optimize future selections

### Available Models

- `gemini-2.5-flash` - Latest flash model (recommended)
- `gemini-2.0-flash` - Previous flash model
- `gemini-2.5-flash-lite` - Lightweight flash model
- `gemini-2.0-flash-lite` - Previous lightweight flash model
- `gemini-2.5-pro` - Pro model (more capable but slower)
- `gemini-2.0-flash-exp` - Experimental flash model

### Environment Variable Configuration

You can set your preferred model using the `GEMINI_MODEL` environment variable. If not set, the application defaults to `gemini-2.5-flash`.

## Large Upload Handling

The application is now configured to handle large batch uploads of up to 500 images:

1. **Increased Payload Limits**: Server configured to handle payloads up to 50MB
2. **Extended Timeouts**: Both server and client timeouts increased to 10 minutes
3. **User Confirmation**: Users are warned before uploading large batches
4. **Real-time Feedback**: Upload status displayed during processing
5. **Batch Processing**: Large uploads are processed efficiently to avoid memory issues
6. **Helpful Tips**: Guidance provided for handling large uploads

### Best Practices for Large Uploads

- For batches of 100+ images, processing may take several minutes
- If experiencing timeouts, try uploading in smaller batches (50 or fewer at a time)
- Processing continues in the background even if the connection appears to time out
- You can safely close and reopen the browser to check results later

## Troubleshooting

### Vercel Deployment Issues

**Issue**: "Network error: Unexpected token 'R', "Request En"... is not valid JSON"

**Solution**: This error occurs when the Vercel serverless function times out or runs out of memory. Try these solutions:

1. **Reduce batch size**: Upload fewer images at a time (25 or fewer for Vercel deployments)
2. **Check Vercel logs**: Go to your Vercel dashboard and check the function logs for specific error messages
3. **Check API key**: Ensure your GEMINI_API_KEY environment variable is properly set in Vercel
4. **See detailed guide**: Refer to [VERCEL_TROUBLESHOOTING.md](VERCEL_TROUBLESHOOTING.md) for comprehensive solutions

### Local Development Issues

**Issue**: Black screen or blank page after deployment

**Solution**: 
1. Ensure you've built the frontend: `npm run build`
2. Check that the `client/dist` directory contains the built files
3. Verify the vercel.json configuration routes static assets correctly

### API Processing Issues

**Issue**: "Network error" when processing large batches

**Solution**:
1. Try processing smaller batches (25 images at a time for Vercel)
2. Check your internet connection
3. Verify your Google Gemini API key is valid and has sufficient quota
4. Try switching to a different model using the model selection dropdown

## Recent Improvements

- Enhanced parallel processing with up to 5 concurrent API calls
- Added real-time progress bar with numerical indicators (e.g., 5/15 files processed)
- Improved OMR sheet number extraction with specific format recognition
- Updated to the latest @google/generative-ai SDK
- Better error handling and response parsing
- Vercel deployment support with proper configuration
- Environment variable support for API keys and configuration
- Automatic model switching with fallback when rate limits are reached
- Improved error display showing only filenames for failed files
- Model usage statistics tracking for optimization
- Enhanced handling of large batch uploads (100+ images)
- **Improved error handling for Vercel deployments**
- **Automatic batch size recommendations for Vercel**
- **Better timeout handling and error messages**
