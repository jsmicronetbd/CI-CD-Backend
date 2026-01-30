// Node 18+ has global fetch by default
// To be safe without external deps for the test script if possible, or just install it. The user has 'express' 'cors' installed. I can just use 'http' or simpler, check for global fetch.
// Actually, let's just use a simple async IIFE with global fetch (Node 18+) or require http. 
// Safest is standard http or install axios/node-fetch. I'll stick to built-in http or assume Node 18+. I'll try global fetch first.
// If it fails, I'll use http.

// Function to delay
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function runTests() {
  const baseUrl = 'http://localhost:3000';
  
  console.log('--- Starting Verification ---');
  
  try {
    // 1. GET /products (Should be empty initially)
    console.log('1. Testing GET /products...');
    let res = await fetch(`${baseUrl}/products`);
    let data = await res.json();
    console.log('GET Response:', data);
    if (!Array.isArray(data) || data.length !== 0) throw new Error('Expected empty array');

    // 2. POST /products
    console.log('\n2. Testing POST /products...');
    const newProduct = { name: 'Laptop', price: 999 };
    res = await fetch(`${baseUrl}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
    });
    const createdProduct = await res.json();
    console.log('POST Response:', createdProduct);
    if (createdProduct.name !== 'Laptop') throw new Error('Product name mismatch');
    if (!createdProduct.id) throw new Error('Missing ID');
    const productId = createdProduct.id;

    // 3. GET /products (Should have 1 item)
    console.log('\n3. Testing GET /products again...');
    res = await fetch(`${baseUrl}/products`);
    data = await res.json();
    console.log('GET Response:', data);
    if (data.length !== 1) throw new Error('Expected 1 product');

    // 4. PUT /products/:id
    console.log('\n4. Testing PUT /products/:id...');
    const updateData = { price: 1099 };
    res = await fetch(`${baseUrl}/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    });
    const updatedProduct = await res.json();
    console.log('PUT Response:', updatedProduct);
    if (updatedProduct.price !== 1099) throw new Error('Price not updated');
    if (updatedProduct.name !== 'Laptop') throw new Error('Name lost during update');

    console.log('\n--- Verification PASSED ---');
  } catch (err) {
    console.error('\n--- Verification FAILED ---');
    console.error(err);
    process.exit(1);
  }
}

// Check if fetch is available (Node 18+)
if (typeof fetch === 'undefined') {
    console.log('Node version might be old, installing node-fetch...');
    // This is a check, but we are running this script. I'll just assume I can run "npm install node-fetch" before running this if needed.
    // But better: I will write a script that uses 'http' module to be dependency-free for the test script. 
}

runTests();
