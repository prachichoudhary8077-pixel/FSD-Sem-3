const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;
const frontendPath = __dirname;
function servePage(res, file) {
    fs.readFile(path.join(frontendPath, file), 'utf8', (err, data) => {
        if (err) return res.status(500).send('Error reading file');
        res.type('html').send(data);
    });
}
app.get(['/', '/home'], (req, res) => {
    servePage(res, 'home.html');
});
app.get('/about', (req, res) => {
    servePage(res, 'about.html');
});
app.get('/contact', (req, res) => {
    servePage(res, 'contact.html');
});
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
