require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dns = require('dns');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

// In-memory storage (resets when the server restarts)
const urls = [];            // index + 1 = short_url
const urlToShort = new Map();

app.post('/api/shorturl', function(req, res) {
  const input = req.body.url;

  // must be a valid http(s) URL like http://www.example.com
  let parsed;
  try {
    parsed = new URL(input);
  } catch (e) {
    return res.json({ error: 'invalid url' });
  }
  if (!/^https?:$/.test(parsed.protocol) || !/^https?:\/\//i.test(input)) {
    return res.json({ error: 'invalid url' });
  }

  // the hostname must actually resolve
  dns.lookup(parsed.hostname, function(err) {
    if (err) return res.json({ error: 'invalid url' });

    let short = urlToShort.get(input);
    if (!short) {
      urls.push(input);
      short = urls.length;
      urlToShort.set(input, short);
    }
    res.json({ original_url: input, short_url: short });
  });
});

app.get('/api/shorturl/:short_url', function(req, res) {
  const id = parseInt(req.params.short_url, 10);
  const target = urls[id - 1];
  if (!target) {
    return res.json({ error: 'No short URL found for the given input' });
  }
  res.redirect(target);
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
