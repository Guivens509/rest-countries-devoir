'use strict';

const http = require('http');
const API_KEY = 'rc_live_e191dd86733b49e1b878eac18a22882b';
const API_BASE = 'https://api.restcountries.com/countries/v5';
const PORT = 3000;

function getPage() {
  return `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Atlas Mondial Interactif</title>
    <style>
      body { margin:0; font-family:system-ui, sans-serif; background:#f4f7fb; color:#172033; }
      main { max-width:1100px; margin:0 auto; padding:2rem 1.25rem 2.5rem; }
      .hero, .results { width:min(1100px, calc(100% - 2rem)); margin:0 auto; }
      .hero-content { background:#fff; border:1px solid #dfe7f1; border-radius:20px; padding:2rem; box-shadow:0 10px 30px rgba(15,108,189,0.08); }
      .eyebrow { margin:0 0 0.2rem; font-size:.8rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:#0f6cbd; }
      h2 { margin:0; font-size:clamp(2rem, 3vw, 3rem); }
      .search-form { display:flex; flex-wrap:wrap; gap:.75rem; margin-top:1.2rem; }
      .search-form input { flex:1 1 280px; padding:.9rem 1rem; border:1px solid #dfe7f1; border-radius:10px; font-size:1rem; }
      .search-form button { border:0; border-radius:10px; padding:.9rem 1.1rem; background:#0f6cbd; color:#fff; cursor:pointer; font-weight:700; }
      .search-form button:hover { background:#0b4f8a; }
      .field-error { min-height:1.25rem; margin:0.7rem 0 0; color:#b42318; font-weight:600; }
      .results { padding:0 0 2.5rem; }
      .status, .empty-state { background:#fff; border:1px solid #dfe7f1; border-radius:16px; padding:1.2rem 1.4rem; color:#5c6982; }
      .country-card { display:grid; grid-template-columns:minmax(220px,320px) 1fr; gap:1.5rem; background:#fff; border:1px solid #dfe7f1; border-radius:20px; padding:1.4rem; box-shadow:0 10px 30px rgba(15,108,189,0.08); margin-top:1.5rem; }
      .flag-wrap { display:block; border-radius:14px; border:1px solid #dfe7f1; min-height:180px; background:#eef5fb; overflow:hidden; }
      .flag-wrap img { width:100%; height:100%; object-fit:cover; }
      .card-body h3 { margin:.5rem 0 1rem; font-size:2rem; }
      .card-body dl { display:grid; gap:.85rem; margin:1rem 0 0; }
      .card-body div { display:grid; grid-template-columns:auto 1fr; align-items:center; gap:1rem; border-bottom:1px solid #dfe7f1; padding-bottom:.5rem; }
      .card-body dt { font-weight:700; }
      .card-body dd { margin:0; text-align:right; color:#5c6982; overflow-wrap:anywhere; }
      .sr-only { position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }

      @media (max-width: 700px) {
        .country-card { grid-template-columns:1fr; }
        .card-body div { grid-template-columns:auto 1fr; }
        .card-body dd { text-align:right; }
      }

      @media (max-width: 480px) {
        main { padding:1rem; }
        .hero-content { padding:1.25rem; }
        .country-card { padding:1rem; }
      }
    </style>
  </head>
  <body>
    <main>
      <section class="hero">
        <div class="hero-content">
          <p class="eyebrow">Repérage</p>
          <h2>Découvrez un pays en quelques secondes</h2>
          <form id="country-form" class="search-form" novalidate>
            <label class="sr-only" for="country-input">Nom du pays</label>
            <input id="country-input" name="country" type="text" placeholder="Ex. Haïti, Japon, Brésil…" autocomplete="off" aria-describedby="country-error" />
            <button type="submit">Explorer</button>
          </form>
          <p id="country-error" class="field-error" role="alert" hidden></p>
        </div>
      </section>

      <section id="resultat" class="results" aria-live="polite" aria-atomic="true">
        <div id="loading-indicator" class="status" hidden>
          <p>Chargement des données…</p>
        </div>

        <p id="status-message" class="status" hidden></p>

        <article id="country-card" class="country-card" hidden>
          <div class="flag-wrap"><img id="card-flag-img" src="" alt="" /></div>
          <div class="card-body">
            <p class="sr-only">Fiche d’identité</p>
            <h3 id="card-name"></h3>
            <dl>
              <div><dt>Capitale</dt><dd id="card-capital"></dd></div>
              <div><dt>Population</dt><dd id="card-population"></dd></div>
              <div><dt>Région</dt><dd id="card-region"></dd></div>
              <div><dt>Monnaie</dt><dd id="card-currency"></dd></div>
              <div><dt>Langues</dt><dd id="card-languages"></dd></div>
            </dl>
          </div>
        </article>

        <div id="empty-state" class="status"><p>Aucun pays affiché pour l’instant. Lancez une recherche.</p></div>
      </section>
    </main>

    <script>
      'use strict';

      const form = document.getElementById('country-form');
      const input = document.getElementById('country-input');
      const inputError = document.getElementById('country-error');
      const loadingIndicator = document.getElementById('loading-indicator');
      const statusMessage = document.getElementById('status-message');
      const countryCard = document.getElementById('country-card');
      const emptyState = document.getElementById('empty-state');
      const flagImg = document.getElementById('card-flag-img');
      const cardName = document.getElementById('card-name');
      const cardCapital = document.getElementById('card-capital');
      const cardPopulation = document.getElementById('card-population');
      const cardRegion = document.getElementById('card-region');
      const cardCurrency = document.getElementById('card-currency');
      const cardLanguages = document.getElementById('card-languages');

      function showLoading() {
        loadingIndicator.hidden = false;
        statusMessage.hidden = true;
        countryCard.hidden = true;
        emptyState.hidden = true;
      }

      function showError(message) {
        loadingIndicator.hidden = true;
        countryCard.hidden = true;
        emptyState.hidden = true;
        statusMessage.textContent = message;
        statusMessage.hidden = false;
      }

      function showCard() {
        loadingIndicator.hidden = true;
        statusMessage.hidden = true;
        emptyState.hidden = true;
        countryCard.hidden = false;
      }

      function setFieldInvalid(message) {
        input.setAttribute('aria-invalid', 'true');
        inputError.textContent = message;
        inputError.hidden = false;
      }

      function clearFieldInvalid() {
        input.removeAttribute('aria-invalid');
        inputError.textContent = '';
        inputError.hidden = true;
      }

      input.addEventListener('input', () => {
        if (input.value.trim().length > 0 && input.getAttribute('aria-invalid') === 'true') {
          clearFieldInvalid();
        }
      });

      function formatPopulation(population) {
        if (typeof population !== 'number') return 'Non disponible';
        return population.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');
      }

      function formatCurrencies(currencies) {
        if (!currencies) return 'Non disponible';

        const entries = Array.isArray(currencies)
          ? currencies.map((c) => (c.name || c.code) + (c.symbol ? ' (' + c.symbol + ')' : ''))
          : Object.entries(currencies).map(
              ([code, info]) => (info?.name || code) + (info?.symbol ? ' (' + info.symbol + ')' : '')
            );

        return entries.length > 0 ? entries.join(', ') : 'Non disponible';
      }

      function formatLanguages(languages) {
        if (!languages) return 'Non disponible';

        const names = Array.isArray(languages)
          ? languages.map((l) => l.name).filter(Boolean)
          : Object.values(languages);

        return names.length > 0 ? names.join(', ') : 'Non disponible';
      }

      function renderCountry(country) {
        const commonName = country?.names?.common || 'Nom inconnu';

        flagImg.src = country?.flag?.url_svg || '';
        flagImg.alt = country?.flag?.description || 'Drapeau de ' + commonName;
        cardName.textContent = commonName;
        cardCapital.textContent = country?.capitals?.[0]?.name || 'Non disponible';
        cardPopulation.textContent = formatPopulation(country?.population);
        cardRegion.textContent = country?.region || 'Non disponible';
        cardCurrency.textContent = formatCurrencies(country?.currencies);
        cardLanguages.textContent = formatLanguages(country?.languages);

        showCard();
      }

      async function fetchCountry(query) {
        const url = new URL('/country', window.location.origin);
        url.searchParams.set('name', query);

        const response = await fetch(url.toString());

        if (!response.ok) {
          const errorBody = await response.text();
          try {
            const parsed = JSON.parse(errorBody);
            throw new Error(parsed?.errors?.[0]?.message || 'Erreur de l’API (code ' + response.status + ').');
          } catch {
            throw new Error('Erreur de l’API (code ' + response.status + ').');
          }
        }

        const payload = await response.json();
        const objects = payload?.data?.objects || [];

        if (objects.length === 0) {
          throw new Error('Aucun résultat trouvé pour cette recherche. Veuillez vérifier l’orthographe.');
        }

        return objects[0];
      }

      form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const query = input.value.trim();

        if (query.length === 0) {
          setFieldInvalid('Veuillez saisir le nom d’un pays avant de lancer la recherche.');
          input.focus();
          return;
        }

        clearFieldInvalid();
        showLoading();

        try {
          const country = await fetchCountry(query);
          renderCountry(country);
        } catch (error) {
          showError(error.message || 'Une erreur inattendue est survenue.');
          console.error('Atlas Mondial — échec de la recherche :', error);
        }
      });
    </script>
  </body>
</html>`;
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
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      return res.end('Missing name query parameter');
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

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(getPage());
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
