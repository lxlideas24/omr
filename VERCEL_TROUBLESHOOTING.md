# Vercel Deployment Troubleshooting Guide

This guide addresses common issues when deploying the OMR Data Extractor application to Vercel.

## Common Issues and Solutions

### Issue: "Network error: Unexpected token 'R', "Request En"... is not valid JSON"

**Cause**: This error occurs when Vercel serverless functions time out or encounter memory limits, returning an HTML error page instead of JSON.

**Solutions**:

1. **Reduce batch size**: 
   - Vercel has stricter timeout limits than local development
   - Upload 25 files or fewer at a time instead of 75+
   - The application now automatically detects Vercel deployment and recommends smaller batches

2. **Check Vercel Function Logs**:
   - Go to your Vercel Dashboard
   - Select your project
   - Click on "Functions" tab
   - Look for errors in the `/api/extract` function logs

3. **Verify Environment Variables**:
   - Ensure `GEMINI_API_KEY` is set in Vercel Environment Variables
   - Go to Project Settings → Environment Variables
   - Check that the variable is set for the correct environment (Production/Preview/Development)

4. **Check API Key Quotas**:
   - Verify your Google Gemini API key has sufficient quota
   - Some models have stricter rate limits

### Issue: Black Screen or Blank Page After Deployment

**Cause**: Incorrect routing or missing static assets.

**Solutions**:

1. **Verify Build Process**:
   ```bash
   cd client
   npm run build
   ```
   - Ensure the `client/dist` directory is generated correctly

2. **Check vercel.json Configuration**:
   - Ensure routes are properly configured to serve static assets
   - Verify the catch-all route points to `index.html` for SPA routing

### Issue: Processing Fails with Large Batches on Vercel

**Cause**: Vercel serverless functions have execution time and memory limits.

**Solutions**:

1. **Use Smaller Batches**:
   - Upload 25 files or fewer at a time
   - The UI now shows a warning for large uploads when deployed on Vercel

2. **Switch to a Faster Model**:
   - Use `gemini-2.5-flash-lite` or `gemini-2.0-flash-lite` for faster processing
   - These models are optimized for speed

3. **Monitor Vercel Function Performance**:
   - Check the Vercel Dashboard for function execution times
   - Look for "Duration" and "Memory" metrics

## Vercel Limitations

### Free Tier Limitations:
- **Execution Timeout**: 10 seconds for serverless functions
- **Memory**: 1GB for serverless functions
- **Concurrent Invocations**: Limited concurrent executions

### Pro Tier Benefits:
- **Execution Timeout**: Up to 60 seconds
- **Memory**: Up to 3GB
- **Higher Concurrency**: More simultaneous executions

## Best Practices for Vercel Deployment

### 1. Optimize Batch Sizes
- **Free Tier**: Process 10-15 images per batch
- **Pro Tier**: Process 25-50 images per batch

### 2. Choose Appropriate Models
- For speed: Use `gemini-2.5-flash-lite` or `gemini-2.0-flash-lite`
- For accuracy: Use `gemini-2.5-flash` or `gemini-2.5-pro`

### 3. Monitor Function Performance
- Regularly check Vercel Dashboard for:
  - Function execution times
  - Memory usage
  - Error rates

### 4. Handle Timeouts Gracefully
- The application now includes:
  - Automatic batch size recommendations for Vercel
  - Improved error messages for timeout scenarios
  - Better client-side timeout handling

## Testing Your Deployment

### 1. Verify Environment Variables
```bash
# Using Vercel CLI
vercel env pull  # Pull environment variables locally
```

### 2. Test API Endpoint
```bash
# Test health endpoint
curl https://your-app.vercel.app/api/health
```

### 3. Check Build Logs
- Vercel Dashboard → Deployments → Select latest deployment
- Review build logs for any errors

## Upgrading from Free to Pro

If you consistently process large batches:

1. Go to Vercel Dashboard
2. Click on your profile → Plans
3. Upgrade to Pro plan for:
   - Longer execution timeouts
   - More memory
   - Higher concurrency

## Contact Support

If issues persist:

1. Check [Vercel Documentation](https://vercel.com/docs)
2. Visit [Vercel Community](https://github.com/vercel/community/discussions)
3. Contact Vercel Support through your dashboard