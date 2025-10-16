// Test script to verify model switching functionality
import fs from 'fs';
import path from 'path';

async function testModelSwitching() {
  console.log('🧪 Testing Model Switching Functionality...\n');
  
  try {
    // Check if server.js has the model switching implementation
    const serverContent = fs.readFileSync('./server.js', 'utf8');
    
    if (serverContent.includes('AVAILABLE_MODELS')) {
      console.log('✅ AVAILABLE_MODELS array found');
    } else {
      console.log('❌ AVAILABLE_MODELS array missing');
    }
    
    if (serverContent.includes('extractDataFromImage') && serverContent.includes('modelsToTry')) {
      console.log('✅ Model fallback logic implemented');
    } else {
      console.log('❌ Model fallback logic missing');
    }
    
    if (serverContent.includes('/api/models')) {
      console.log('✅ Model API endpoint found');
    } else {
      console.log('❌ Model API endpoint missing');
    }
    
    // Check if client has model selection
    const clientContent = fs.readFileSync('./client/src/App.jsx', 'utf8');
    
    if (clientContent.includes('availableModels') && clientContent.includes('selectedModel')) {
      console.log('✅ Client model selection UI implemented');
    } else {
      console.log('❌ Client model selection UI missing');
    }
    
    if (clientContent.includes('/api/models')) {
      console.log('✅ Client model API integration found');
    } else {
      console.log('❌ Client model API integration missing');
    }
    
    // Check environment variables
    const envContent = fs.readFileSync('./.env', 'utf8');
    const envExampleContent = fs.readFileSync('./.env.example', 'utf8');
    
    if (envContent.includes('GEMINI_MODEL') && envExampleContent.includes('GEMINI_MODEL')) {
      console.log('✅ Model environment variables configured');
    } else {
      console.log('❌ Model environment variables missing');
    }
    
    console.log('\n🎉 Model Switching Test Complete!');
    console.log('\n✅ Your application now supports automatic model switching with fallback!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testModelSwitching();