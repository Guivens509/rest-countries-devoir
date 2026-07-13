'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const API_KEY = 'rc_live_e191dd86733b49e1b878eac18a22882b';
const API_BASE = 'https://api.restcountries.com/countries/v5';
const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

function getMimeType(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

async function sendStaticFile(res, requestPath) {
  const safePath = path.normalize(path.join(PUBLIC_DIR, requestPath));
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Accès refusé');
  }

  try {
    const data = await fs.promises.readFile(safePath);
    res.writeHead(200, { 'Content-Type': getMimeType(safePath) });
    res.end(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Fichier introuvable');
    } else {
      console.error('Static file error:', error);
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Erreur serveur');
    }
  }
}

async function proxyCountry(name) {
  const apiUrl = new URL(API_BASE);
  apiUrl.searchParams.set('q', name);
  apiUrl.searchParams.set('limit', '1');
  apiUrl.searchParams.set(
    'response_fields',
    'names.common,capitals.name,flag.url_svg,flag.description,region,population,currencies,languages'
  );

  const apiResponse = await fetch(apiUrl.toString(), {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
    },
  });

  const body = await apiResponse.text();
  return {
    status: apiResponse.status,
    body,
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  if (url.pathname === '/country') {
    const name = url.searchParams.get('name');
    if (!name) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ errors: [{ message: 'Paramètre name manquant' }] }));
    }

    try {
      const apiResult = await proxyCountry(name);
      res.writeHead(apiResult.status, { 'Content-Type': 'application/json' });
      return res.end(apiResult.body);
    } catch (error) {
      console.error('Proxy error:', error);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ errors: [{ message: 'Erreur proxy API' }] }));
    }
  }

  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'text/plain' });
    return res.end('Méthode non autorisée');
  }

  const requestPath = url.pathname === '/' ? '/index.html' : url.pathname;
  return sendStaticFile(res, requestPath);
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
