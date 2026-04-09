const http = require('http');
const fs = require('fs');
const url = require('url');
const path = require('path');

const emitter = require('./events/AppEmitter');
const TextTransform = require('./streams/TextTransform');
const EchoDuplex = require('./streams/EchoDuplex');

const PORT = 3000;

// EVENT LOG
emitter.on('log', (data) => {
    const log = `[${new Date().toISOString()}] ${data}\n`;
    fs.appendFileSync(path.join(__dirname, 'data/log.txt'), log);
});

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);

    try {

        // ===== CSS =====
        if (req.url === '/style.css') {
            const css = fs.readFileSync(path.join(__dirname, 'public/style.css'));
            res.writeHead(200, { 'Content-Type': 'text/css' });
            return res.end(css);
        }

        // ===== HOME =====
        else if (req.url === '/') {
            const html = fs.readFileSync(path.join(__dirname, 'views/index.html'), 'utf8');
            res.writeHead(200, { 'Content-Type': 'text/html' });
            return res.end(html);
        }

        // ===== EVENTS =====
        else if (req.url === '/events') {

            emitter.on('test', (data) => {
                console.log("ON:", data);
            });

            emitter.once('onceEvent', () => {
                console.log("ONCE triggered");
            });

            emitter.emit('test', "Hello EventEmitter");
            emitter.emit('onceEvent');
            emitter.emit('onceEvent');

            const html = fs.readFileSync(path.join(__dirname, 'views/events.html'), 'utf8');
            res.writeHead(200, { 'Content-Type': 'text/html' });
            return res.end(html);
        }

        // ===== REQUEST PAGE =====
        else if (req.url === '/request') {
            const html = fs.readFileSync(path.join(__dirname, 'views/request.html'), 'utf8');
            res.writeHead(200, { 'Content-Type': 'text/html' });
            return res.end(html);
        }

        // ===== REQUEST INFO =====
        else if (req.url.startsWith('/request-info')) {
            res.writeHead(200, { 
                'Content-Type': 'text/plain',
                'Custom-Header': 'Demo'
            });

            res.write(`URL: ${req.url}\n`);
            res.write(`Method: ${req.method}\n`);
            res.write(`Query: ${JSON.stringify(parsedUrl.query)}\n`);

            res.write(`\nHeaders:\n`);
            res.write(JSON.stringify(req.headers, null, 2));

            return res.end();
        }

        // ===== STREAM PAGE =====
        else if (req.url === '/streams') {
            const html = fs.readFileSync(path.join(__dirname, 'views/streams.html'), 'utf8');
            res.writeHead(200, { 'Content-Type': 'text/html' });
            return res.end(html);
        }

        // ===== EVENT TRIGGER =====
        else if (req.url === '/event') {
            emitter.triggerEvent("User triggered event");
            return res.end("Event logged!");
        }

        // ===== JSON =====
        else if (req.url === '/json') {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ message: "Hello JSON" }));
        }

        // ===== IMAGE =====
        else if (req.url === '/image') {
            const imgPath = path.join(__dirname, 'public/images/test.jpg');
            const imgStream = fs.createReadStream(imgPath);

            res.writeHead(200, { 'Content-Type': 'image/jpeg' });
            return imgStream.pipe(res);
        }

        // ===== DOWNLOAD LOG =====
        else if (req.url === '/download-log') {
            const logPath = path.join(__dirname, 'data/log.txt');
            const logStream = fs.createReadStream(logPath);

            res.writeHead(200, {
                'Content-Type': 'text/plain',
                'Content-Disposition': 'attachment; filename=log.txt'
            });

            return logStream.pipe(res);
        }

        // ===== READABLE =====
        else if (req.url === '/read') {
            const stream = fs.createReadStream(path.join(__dirname, 'data/story.txt'));
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            return stream.pipe(res);
        }

        // ===== WRITABLE =====
        else if (req.url === '/write' && req.method === 'POST') {
            let body = '';

            req.on('data', chunk => body += chunk);

            req.on('end', () => {
                const ws = fs.createWriteStream(path.join(__dirname, 'data/story.txt'), { flags: 'a' });
                ws.write(body + '\n');
                ws.end();

                res.end("Saved!");
            });
        }

        // ===== TRANSFORM =====
        else if (req.url === '/transform') {
            const rs = fs.createReadStream(path.join(__dirname, 'data/story.txt'));
            const transform = new TextTransform();

            res.writeHead(200, { 'Content-Type': 'text/plain' });
            return rs.pipe(transform).pipe(res);
        }

        // ===== DUPLEX =====
        else if (req.url === '/duplex' && req.method === 'POST') {
            const duplex = new EchoDuplex();

            res.writeHead(200, { 'Content-Type': 'text/plain' });
            return req.pipe(duplex).pipe(res);
        }

        // ===== NOT FOUND =====
        else {
            res.writeHead(404);
            res.end("Not Found");
        }

    } catch (err) {
        console.error("❌ SERVER ERROR:", err);
        res.writeHead(500);
        res.end("Server Error (check terminal)");
    }
});

server.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
});