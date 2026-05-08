const https = require('https');
const FormData = require('form-data');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { createClient } = require('@libsql/client');

const BASE = 'hrsuite-backend-rnrm.onrender.com';

function apiRequest(method, apiPath, body, token, isForm = false) {
  return new Promise((resolve, reject) => {
    let postData, contentType, contentLength;
    if (isForm) {
      postData = body; // FormData buffer
      contentType = body.getHeaders()['content-type'];
      contentLength = body.getLengthSync();
    } else {
      postData = JSON.stringify(body);
      contentType = 'application/json';
      contentLength = Buffer.byteLength(postData);
    }
    const headers = { 'Content-Type': contentType, 'Content-Length': contentLength };
    if (token) headers['Authorization'] = 'Bearer ' + token;

    const req = https.request({ hostname: BASE, path: apiPath, method, headers }, res => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    if (isForm) body.pipe(req);
    else { req.write(postData); req.end(); }
  });
}

async function run() {
  // 1. Login admin
  const loginRes = await apiRequest('POST', '/api/login', { email: 'admin@insuite.ci', password: 'password123' }, null);
  const { token } = JSON.parse(loginRes.body);
  console.log('Admin login OK');

  // 2. Lire les données locales de l'employé
  const local = createClient({ url: 'file:' + path.join(__dirname, 'data.db') });
  const le = await local.execute('SELECT * FROM employees');
  const emp = {};
  le.columns.forEach((c, i) => emp[c] = typeof le.rows[0][i] === 'bigint' ? Number(le.rows[0][i]) : le.rows[0][i]);
  console.log('Employé local:', emp.name, emp.email);

  // 3. Créer la fiche employé via l'API admin (multipart/form-data)
  const form = new FormData();
  form.append('name', emp.name || '');
  form.append('position', emp.position || '');
  form.append('dept', emp.dept || '');
  form.append('status', emp.status || 'Actif');
  form.append('salary', String(emp.salary || 0));
  form.append('email', emp.email || '');
  form.append('birthDate', emp.birthDate || '');
  form.append('birthPlace', emp.birthPlace || '');
  form.append('contractType', emp.contractType || '');
  form.append('phone', emp.phone || '');
  form.append('address', emp.address || '');
  form.append('gender', emp.gender || '');
  form.append('annualLeaveAllowed', String(emp.annualLeaveAllowed || 22));
  form.append('permissionDaysAllowed', String(emp.permissionDaysAllowed || 5));
  form.append('userId', '2'); // user id=2 sur Render (créé par register)

  const empRes = await apiRequest('POST', '/api/employees', form, token, true);
  console.log('Création employé:', empRes.status, empRes.body);

  // 4. Vérifier la liste des employés
  const listRes = await apiRequest('GET', '/api/employees', {}, token);
  console.log('Liste employés:', listRes.status, listRes.body);

  process.exit(0);
}

run().catch(e => { console.error(e.message); process.exit(1); });
