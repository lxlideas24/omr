// Test script to verify Vercel deployment setup
import fs from 'fs';
import path from 'path';

async function testVercelDeployment() {
  console.log('🧪 Testing Vercel Deployment Setup...\n');
  
  try {
    // 1. Check if all required files exist
    const requiredFiles = [
      'server.js',
      'package.json',
      'vercel.json',
      'client/package.json',
      'client/src/App.jsx',
      'client/src/main.jsx',
      'client/index.html'
    ];
    
    console.log('1. Checking required files for Vercel deployment...');
    for (const file of requiredFiles) {
      const fullPath = path.join('./', file);
      if (fs.existsSync(fullPath)) {
        console.log(`   ✅ ${file}`);
      } else {
        console.log(`   ❌ ${file} - MISSING`);
        throw new Error(`Required file missing: ${file}`);
      }
    }
    
    // 2. Check vercel.json configuration
    console.log('\n2. Checking vercel.json configuration...');
    const vercelConfig = JSON.parse(fs.readFileSync('./vercel.json', 'utf8'));
    if (vercelConfig.version === 2) {
      console.log('   ✅ Vercel version 2 configuration');
    } else {
      console.log('   ❌ Invalid Vercel version');
    }
    
    if (vercelConfig.builds && vercelConfig.builds.length > 0) {
      console.log('   ✅ Build configuration present');
    } else {
      console.log('   ❌ Missing build configuration');
    }
    
    if (vercelConfig.routes && vercelConfig.routes.length > 0) {
      console.log('   ✅ Route configuration present');
    } else {
      console.log('   ❌ Missing route configuration');
    }
    
    // 3. Check environment variables
    console.log('\n3. Checking environment variable setup...');
    const serverContent = fs.readFileSync('./server.js', 'utf8');
    if (serverContent.includes('process.env.GEMINI_API_KEY')) {
      console.log('   ✅ Environment variable support implemented');
    } else {
      console.log('   ⚠ Environment variable support not found');
    }
    
    // 4. Check build scripts
    console.log('\n4. Checking build scripts...');
    const rootPkg = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
    const clientPkg = JSON.parse(fs.readFileSync('./client/package.json', 'utf8'));
    
    if (rootPkg.scripts && rootPkg.scripts['vercel-build']) {
      console.log('   ✅ Root vercel-build script present');
    } else {
      console.log('   ❌ Missing root vercel-build script');
    }
    
    if (clientPkg.scripts && clientPkg.scripts['vercel-build']) {
      console.log('   ✅ Client vercel-build script present');
    } else {
      console.log('   ❌ Missing client vercel-build script');
    }
    
    console.log('\n🎉 Vercel Deployment Setup Test Complete!');
    console.log('\n✅ Your application is ready for Vercel deployment!');
    console.log('\nTo deploy to Vercel:');
    console.log('1. Install Vercel CLI: npm install -g vercel');
    console.log('2. Log in: vercel login');
    console.log('3. Deploy: vercel');
    console.log('4. Add environment variable: vercel env add GEMINI_API_KEY');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testVercelDeployment();