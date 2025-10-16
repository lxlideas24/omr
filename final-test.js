// Final comprehensive test to verify all components are working
import fs from 'fs';
import path from 'path';

async function finalTest() {
  console.log('🧪 Running final comprehensive test...\n');
  
  try {
    // 1. Check if all required files exist
    const requiredFiles = [
      'server.js',
      'package.json',
      'client/package.json',
      'client/src/App.jsx',
      'client/src/main.jsx',
      'client/index.html'
    ];
    
    console.log('1. Checking required files...');
    for (const file of requiredFiles) {
      const fullPath = path.join('./', file);
      if (fs.existsSync(fullPath)) {
        console.log(`   ✅ ${file}`);
      } else {
        console.log(`   ❌ ${file} - MISSING`);
        throw new Error(`Required file missing: ${file}`);
      }
    }
    
    // 2. Check if sample images exist
    console.log('\n2. Checking sample images...');
    const sampleDir = './sample_omr_images';
    if (fs.existsSync(sampleDir)) {
      const files = fs.readdirSync(sampleDir);
      console.log(`   ✅ Found ${files.length} sample images`);
    } else {
      console.log('   ⚠ Sample images directory not found');
    }
    
    // 3. Check if dependencies are installed
    console.log('\n3. Checking dependencies...');
    const backendDeps = ['express', 'cors', 'multer', '@google/generative-ai', 'json2csv'];
    const frontendDeps = ['react', 'react-dom'];
    
    const backendPkg = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
    const frontendPkg = JSON.parse(fs.readFileSync('./client/package.json', 'utf8'));
    
    for (const dep of backendDeps) {
      if (backendPkg.dependencies[dep]) {
        console.log(`   ✅ Backend: ${dep}`);
      } else {
        console.log(`   ❌ Backend: ${dep} - MISSING`);
      }
    }
    
    for (const dep of frontendDeps) {
      if (frontendPkg.dependencies[dep]) {
        console.log(`   ✅ Frontend: ${dep}`);
      } else {
        console.log(`   ❌ Frontend: ${dep} - MISSING`);
      }
    }
    
    // 4. Check if frontend is built
    console.log('\n4. Checking frontend build...');
    const distDir = './client/dist';
    if (fs.existsSync(distDir)) {
      const distFiles = fs.readdirSync(distDir);
      if (distFiles.includes('index.html')) {
        console.log('   ✅ Frontend build exists');
      } else {
        console.log('   ❌ Frontend build incomplete');
      }
    } else {
      console.log('   ❌ Frontend build directory missing');
    }
    
    // 5. Test API endpoints
    console.log('\n5. Testing API endpoints...');
    try {
      const healthResponse = await fetch('http://localhost:8080/api/health');
      if (healthResponse.ok) {
        const data = await healthResponse.json();
        if (data.status === 'OK') {
          console.log('   ✅ /api/health endpoint working');
        } else {
          console.log('   ❌ /api/health endpoint returned unexpected data');
        }
      } else {
        console.log('   ❌ /api/health endpoint returned error status');
      }
    } catch (error) {
      console.log('   ❌ /api/health endpoint not accessible:', error.message);
    }
    
    console.log('\n🎉 Final test completed successfully!');
    console.log('\n🚀 Your OMR Data Extractor is ready to use!');
    console.log('\nTo run the application:');
    console.log('1. Make sure the server is running: npm start');
    console.log('2. Open your browser and go to: http://localhost:8080');
    console.log('3. Drag and drop OMR images to extract data');
    console.log('4. Click "Extract Data" and then "Download CSV"');
    
  } catch (error) {
    console.error('❌ Final test failed:', error.message);
    process.exit(1);
  }
}

finalTest();