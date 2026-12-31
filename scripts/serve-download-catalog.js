const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.resolve(__dirname, '..', 'catalog');
const port = 8090;

const mimeTypes = {
  '.json': 'application/json',
  '.geojson': 'application/geo+json',
  '.mbtiles': 'application/octet-stream',
  '.pbf': 'application/x-protobuf',
};

const server = http.createServer((request, response) => {
  const urlPath = decodeURIComponent((request.url || '/').split('?')[0]);
  const relativePath = urlPath === '/' ? '/catalog.json' : urlPath;
  const filePath = path.normalize(path.join(root, relativePath));

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    response.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream',
      'Content-Length': data.length,
      'Access-Control-Allow-Origin': '*',
    });
    response.end(data);
  });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`TerraNav catalog server listening on http://0.0.0.0:${port}`);
});
