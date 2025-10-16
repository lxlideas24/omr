# Deployment Guide for Vercel

This guide will help you deploy the OMR Data Extractor application to Vercel.

## Prerequisites

1. A Vercel account (free at [vercel.com](https://vercel.com))
2. The Vercel CLI installed (`npm install -g vercel`)
3. A Google Gemini API key

## Quick Deployment

The easiest way to deploy is using the Vercel Git integration:

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project"
4. Import your Git repository
5. Configure the project:
   - Framework Preset: `Other`
   - Root Directory: `./`
   - Build Command: `npm run vercel-build`
   - Output Directory: `client/dist`
   - Install Command: `npm install`
6. Add the environment variables:
   - `GEMINI_API_KEY` - Your Google Gemini API key
   - `GEMINI_MODEL` - Preferred model (optional, defaults to gemini-2.5-flash)
7. Click "Deploy"

## Manual Deployment with Vercel CLI

1. Install the Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Log in to your Vercel account:
   ```bash
   vercel login
   ```

3. Navigate to your project directory:
   ```bash
   cd /Users/raj/Documents/LXL/orm
   ```

4. Deploy the project:
   ```bash
   vercel
   ```

5. During the deployment process, Vercel will ask you several questions:
   - Set up and deploy? `Y`
   - Which scope? (Select your account)
   - Link to existing project? `N`
   - What's your project's name? `omr-data-extractor`
   - In which directory is your code located? `./`
   - Want to override the settings? `N`

6. After deployment, add your Google Gemini API key as an environment variable:
   ```bash
   vercel env add GEMINI_API_KEY
   ```
   Enter your API key when prompted.

## Environment Variables

You need to set the following environment variables in your Vercel project:

- `GEMINI_API_KEY` - Your Google Gemini API key (get it from Google AI Studio)
- `GEMINI_MODEL` - Preferred Google Gemini model (optional, defaults to gemini-2.5-flash)

There are two ways to set environment variables:

### Option 1: Directly set the value
Go to Vercel Dashboard → Your Project → Settings → Environment Variables

For GEMINI_API_KEY:
- Key: GEMINI_API_KEY
- Value: AIzaSyD1nXLO8D-rC7YlTG_1cUDTeheubKRouHE
- Environment: All (or Production/Preview/Development as needed)

For GEMINI_MODEL (optional):
- Key: GEMINI_MODEL
- Value: gemini-2.5-flash
- Environment: All

Save changes. ✅ This is simplest for testing / small projects.

### Option 2: Using Vercel Secrets (Recommended for Production)

1. Create a secret:
   ```bash
   vercel secrets add gemini-api-key "AIzaSyD1nXLO8D-rC7YlTG_1cUDTeheubKRouHE"
   ```

2. Add the environment variable:
   ```bash
   vercel env add GEMINI_API_KEY @gemini-api-key
   ```

## Custom Domain (Optional)

1. In your Vercel dashboard, go to your project settings
2. Click on "Domains"
3. Add your custom domain
4. Follow the DNS configuration instructions

## Troubleshooting

### Common Issues

1. **Build Failures**: Make sure all dependencies are correctly listed in package.json files

2. **API Key Issues**: Ensure the GEMINI_API_KEY environment variable is correctly set through Vercel dashboard or CLI

3. **File Upload Issues**: Vercel has a 4.5MB limit for serverless functions. The application is configured to handle 5MB files, but you may need to adjust this.

4. **CORS Errors**: The application includes CORS middleware, but if you encounter issues, check Vercel's CORS settings.

### Logs and Monitoring

You can view deployment logs and runtime logs in the Vercel dashboard:

1. Go to your project in the Vercel dashboard
2. Click on "Logs" to see real-time logs
3. Check "Deployments" for build logs

## Updating Your Deployment

To update your deployed application:

1. Make changes to your code
2. Commit and push to your Git repository
3. If using Git integration, Vercel will automatically deploy
4. If using CLI, run `vercel --prod` to deploy to production

## Vercel Configuration

The project includes a `vercel.json` file with the following configuration:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/server.js"
    },
    {
      "src": "/(.*)",
      "dest": "/server.js"
    }
  ]
}
```

This configuration tells Vercel to:
- Use the Node.js runtime for the server
- Route API requests to the server
- Route all other requests to the server (for SPA routing)

**Note**: Environment variables should be set through the Vercel Dashboard or CLI, not in the vercel.json file. The .env file is only for local development.