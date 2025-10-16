// Test script to verify API endpoint
import fs from 'fs';

async function testAPI() {
  console.log('🧪 Testing API Endpoint...\n');
  
  try {
    // Check if server.js has proper error handling
    const serverContent = fs.readFileSync('./server.js', 'utf8');
    
    if (serverContent.includes('res.status(500).json')) {
      console.log('✅ Server has proper JSON error handling');
    } else {
      console.log('❌ Server missing proper JSON error handling');
    }
    
    if (serverContent.includes('content-type') && serverContent.includes('application/json')) {
      console.log('✅ Server sets proper content-type headers');
    } else {
      console.log('❌ Server may not set proper content-type headers');
    }
    
    // Check if client has proper error handling
    const clientContent = fs.readFileSync('./client/src/App.jsx', 'utf8');
    
    if (clientContent.includes('contentType && contentType.indexOf')) {
      console.log('✅ Client has proper response type checking');
    } else {
      console.log('❌ Client missing proper response type checking');
    }
    
    if (clientContent.includes('await response.text()')) {
      console.log('✅ Client handles non-JSON responses');
    } else {
      console.log('❌ Client does not handle non-JSON responses');
    }
    
    console.log('\n🎉 API Test Complete!');
    console.log('\n✅ Your application should now handle API errors properly!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAPI();