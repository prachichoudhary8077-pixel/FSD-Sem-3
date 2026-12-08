const http = require('http');  // module load 
const PORT = 3000;  // server jis port pa run hoga..

// post and put  request sa value change kr shkt hai
let data = 'Hello World'; // data ek variable hai 

// http.createServer() -> node.js ka server create krta hai 
// req->request-> client/postman na kye request bheji
//res->response->server client/postman ko kya reply dega
const server = http.createServer((req, res) => {

    // terminal mai request ki information print krga
    //req.method->get,post,put,delete
    console.log(`Request received: ${req.method} ${req.url}`);

    // response ka content ka type set kr rhe hai
    //text/plain-> respose simple text hai
    res.setHeader('Content-Type', 'text/plain');

    // ye request method get hai 
    
    // GET route
    if (req.method === 'GET' && req.url === '/data') {
        res.statusCode = 200;

        // server response bhej kr request ko complete krta hai
        // is sa data ki current value response mai jaygi
        res.end(data);
    }

    // 
    // POST route
    else if (req.method === 'POST' && req.url === '/data') {
        let body = '';
        req.on('data', chunk => {
            body += chunk;
        });
        req.on('end', () => {
            data = body;
            res.statusCode = 201;
            res.end('Data created: ' + data);
        });
    }
    // PUT route
    else if (req.method === 'PUT' && req.url === '/data') {
        let body = '';
        req.on('data', chunk => {
            body += chunk;
        });
        req.on('end', () => {
            data = body;
            res.statusCode = 200;
            res.end('Data updated: ' + data);
        });
    }
    // DELETE route
    else if (req.method === 'DELETE' && req.url === '/data') {
        data = '';
        res.statusCode = 200;
        res.end('Data deleted');
    }
    // Route not found
    else {
        res.statusCode = 404;
        res.end('Route not found');
    }
});
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});