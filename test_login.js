// Script de prueba para verificar el login
const API_BASE_URL = 'http://localhost:8000';

async function testLogin() {
  const credentials = {
    email: 'admin@hitfuncional.com',
    password: 'admin123'
  };

  console.log('Probando login con:', credentials);

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `username=${encodeURIComponent(credentials.email)}&password=${encodeURIComponent(credentials.password)}`
    });

    console.log('Status:', response.status);
    console.log('Headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      return;
    }

    const data = await response.json();
    console.log('Success response:', data);
  } catch (error) {
    console.error('Network error:', error);
  }
}

testLogin(); 