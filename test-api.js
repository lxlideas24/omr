// Simple test script to verify the API is working
import axios from 'axios';
import fs from 'fs';

async function testAPI() {
  try {
    console.log('Testing OMR Data Extractor API...');
    
    // Test health endpoint
    const healthResponse = await axios.get('http://localhost:8080/api/health');
    console.log('Health check:', healthResponse.data);
    
    console.log('API is working correctly!');
  } catch (error) {
    console.error('Error testing API:', error.message);
  }
}

testAPI();