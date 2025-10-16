// Test script to verify the main server is working
import fs from 'fs';
import path from 'path';

async function testServer() {
  console.log('🧪 Testing Server Configuration...\n');
  
  try {
    // Check if server.js exists
    if (fs.existsSync('./server.js')) {
      console.log('✅ server.js file found');
    } else {
      console.log('❌ server.js file missing');
      return;
    }
    
    // Check if required environment variables are set
    if (process.env.GEMINI_API_KEY) {
      console.log('✅ GEMINI_API_KEY environment variable set');
    } else {
      console.log('⚠️  GEMINI_API_KEY environment variable not set (will use default)');
    }
    
    // Check if client dist directory exists
    const distPath = path.join('./client', 'dist');
    if (fs.existsSync(distPath)) {
      const distFiles = fs.readdirSync(distPath);
      if (distFiles.length > 0) {
        console.log('✅ Client dist directory exists and has content');
      } else {
        console.log('⚠️  Client dist directory exists but is empty');
      }
    } else {
      console.log('❌ Client dist directory does not exist');
    }
    
    // Check if package.json files exist
    if (fs.existsSync('./package.json') && fs.existsSync('./client/package.json')) {
      console.log('✅ package.json files found');
    } else {
      console.log('❌ package.json files missing');
    }
    
    console.log('\n🔧 To test the server manually:');
    console.log('1. Run: npm start');
    console.log('2. Open browser to: http://localhost:8080');
    console.log('3. Check console for any error messages');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testServer();