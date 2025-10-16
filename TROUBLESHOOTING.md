# Troubleshooting Guide

## Vercel Deployment Issues

### Error: "Environment Variable 'GEMINI_API_KEY' references Secret 'gemini-api-key', which does not exist"

This error occurs when Vercel is trying to resolve a reference to a secret that doesn't exist. Here's how to fix it:

#### Solution 1: Add Environment Variable Through Vercel Dashboard (Recommended)

1. Go to your Vercel Dashboard
2. Select your project
3. Go to Settings → Environment Variables
4. Add a new environment variable:
   - Key: GEMINI_API_KEY
   - Value: AIzaSyD1nXLO8D-rC7YlTG_1cUDTeheubKRouHE
   - Environment: All (or select Production/Preview/Development as needed)
5. Save the changes
6. Redeploy your application

#### Solution 2: Add Environment Variable Through Vercel CLI

1. Add the environment variable:
   ```bash
   vercel env add GEMINI_API_KEY
   ```
2. Enter your API key when prompted
3. Redeploy your application

#### Solution 3: Create the Missing Secret (If you prefer using secrets)

1. Create the secret:
   ```bash
   vercel secrets add gemini-api-key "AIzaSyD1nXLO8D-rC7YlTG_1cUDTeheubKRouHE"
   ```
2. Add the environment variable that references the secret:
   ```bash
   vercel env add GEMINI_API_KEY @gemini-api-key
   ```
3. Redeploy your application

### Why This Error Occurs

This error typically happens when:
1. Your vercel.json file previously contained env references to secrets that don't exist
2. Environment variables were configured in Vercel project settings to reference non-existent secrets
3. There's a cached deployment configuration that still references the old setup

### Prevention

To avoid this issue in the future:
1. Always add environment variables through the Vercel Dashboard or CLI rather than in vercel.json
2. If using secrets, ensure they are created before referencing them
3. After making environment variable changes, always redeploy your application

## Other Common Issues

### Build Failures

If your deployment fails during the build process:
1. Check that all dependencies are correctly listed in package.json files
2. Ensure the build commands in vercel.json match your project structure
3. Verify that the client/dist directory is being generated correctly

### File Upload Issues

If you encounter issues with file uploads:
1. Check Vercel's file size limits (4.5MB for serverless functions)
2. Verify that the multer configuration in server.js matches your requirements
3. Test file uploads locally before deploying

### CORS Errors

If you encounter CORS errors:
1. Ensure the CORS middleware is properly configured in server.js
2. Check Vercel's CORS settings in your project configuration
3. Verify that API endpoints are correctly routed

## Getting Help

If you continue to experience issues:
1. Check the deployment logs in your Vercel Dashboard
2. Review the application logs for runtime errors
3. Ensure your Google Gemini API key is valid and has the necessary permissions