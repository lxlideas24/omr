# Easy Deployment Guide

This guide provides the simplest way to deploy your OMR Data Extractor application to Vercel.

## Prerequisites

1. A Vercel account (free at [vercel.com](https://vercel.com))
2. The Vercel CLI installed (`npm install -g vercel`)
3. Your Google Gemini API key: `AIzaSyD1nXLO8D-rC7YlTG_1cUDTeheubKRouHE`

## Quick Deployment Steps

### 1. Install Vercel CLI
```bash
npm install -g vercel
```

### 2. Log in to Vercel
```bash
vercel login
```

### 3. Navigate to your project directory
```bash
cd /Users/raj/Documents/LXL/orm
```

### 4. Deploy the project
```bash
vercel
```

Answer the prompts as follows:
- Set up and deploy? `Y`
- Which scope? (Select your account)
- Link to existing project? `N`
- What's your project's name? `omr-data-extractor`
- In which directory is your code located? `./`
- Want to override the settings? `N`

### 5. Add your environment variable
```bash
vercel env add GEMINI_API_KEY
```
When prompted, enter your API key: `AIzaSyD1nXLO8D-rC7YlTG_1cUDTeheubKRouHE`

### 6. Redeploy
After adding the environment variable, Vercel will automatically redeploy your application.

## Access Your Application

Once deployment is complete, Vercel will provide you with a URL where your application is hosted.

## Troubleshooting

If you encounter the error "Environment Variable 'GEMINI_API_KEY' references Secret 'gemini-api-key', which does not exist":

1. Go to your Vercel Dashboard
2. Select your project
3. Go to Settings → Environment Variables
4. Add a new environment variable:
   - Key: GEMINI_API_KEY
   - Value: AIzaSyD1nXLO8D-rC7YlTG_1cUDTeheubKRouHE
   - Environment: All
5. Save changes
6. Redeploy your application

## Why This Deployment is Easy

1. **No complex configuration**: The vercel.json file is simplified
2. **Direct environment variable setup**: No need to manage secrets unless you want to
3. **Automatic builds**: Vercel handles the build process automatically
4. **Clear error handling**: The TROUBLESHOOTING.md file provides solutions for common issues

## Updating Your Application

To update your deployed application after making changes:

1. Commit your changes (if using Git)
2. Run: `vercel --prod` to deploy to production