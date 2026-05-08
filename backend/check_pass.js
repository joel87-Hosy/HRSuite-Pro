const bcrypt = require('bcryptjs');
const hash = '$2b$08$BJq0jaoeILZv9SqVe4aFgeTmg4a5grhrO1eHVXcieZptdQxyIKYTS';
const empHash = '$2b$08$c4hwKYJojIIEM8AWp7J2/OuZFF0xo4sqWjiUKaIzL.6XmqhmiNImi';
const passwords = ['admin', 'admin123', 'password', 'password123', 'Admin123', 'insuite', 'insuite123', '123456'];
console.log('=== Admin hash ===');
passwords.forEach(p => { console.log(p, '->', bcrypt.compareSync(p, hash)); });
console.log('=== Employee hash ===');
passwords.forEach(p => { console.log(p, '->', bcrypt.compareSync(p, empHash)); });
