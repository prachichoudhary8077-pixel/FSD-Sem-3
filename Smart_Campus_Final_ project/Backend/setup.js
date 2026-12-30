const fs = require('fs'),
    crypto = require('crypto'),
    readline = require('readline'),
    path = require('path');

const file = path.join(__dirname, '.env');

if (fs.existsSync(file)) {
    console.log('.env already exists. No changes made.');
    process.exit(0);
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Choose a local admin password (12+ characters, no spaces or #): ', p => {

    if (p.length < 12 || /[\s#"'\x60]/.test(p) || Buffer.byteLength(p) > 72) {
        console.log('Invalid password; run setup again.');
        rl.close();
        process.exitCode = 1;
        return;
    }

    fs.writeFileSync(
        file,
        'PORT=5000\nMONGO_URI=mongodb://127.0.0.1:27017/smart_campus_db\nJWT_SECRET=' +
        crypto.randomBytes(32).toString('hex') +
        '\nADMIN_NAME=Campus Admin\nADMIN_EMAIL=admin@example.com\nADMIN_PASSWORD=' +
        p +
        '\n',
        { flag: 'wx' }
    );

    console.log('Configuration created. Run node createAdmin.js. If admin already exists, run node resetAdminPassword.js to use this new password.');

    rl.close();
});