'use strict';

const CONFIG = {
  API_BASE: 'https://api.restcountries.com/countries/v5',
  API_KEY: 'rc_live_e191dd86733b49e1b878eac18a22882b',
};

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
    ? currencies.map((c) => `${c.name || c.code}${c.symbol ? ` (${c.symbol})` : ''}`)
    : Object.entries(currencies).map(
        ([code, info]) => `${info?.name || code}${info?.symbol ? ` (${info.symbol})` : ''}`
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
  flagImg.alt = country?.flag?.description || `Drapeau de ${commonName}`;
  cardName.textContent = commonName;
  cardCapital.textContent = country?.capitals?.[0]?.name || 'Non disponible';
  cardPopulation.textContent = formatPopulation(country?.population);
  cardRegion.textContent = country?.region || 'Non disponible';
  cardCurrency.textContent = formatCurrencies(country?.currencies);
  cardLanguages.textContent = formatLanguages(country?.languages);

  showCard();
}

async function fetchCountry(query) {
  const url = new URL(CONFIG.API_BASE);
  url.searchParams.set('q', query);
  url.searchParams.set('limit', '1');
  url.searchParams.set(
    'response_fields',
    'names.common,capitals.name,flag.url_svg,flag.description,region,population,currencies,languages'
  );

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${CONFIG.API_KEY}`,
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new NotFoundError();
    }
    if (response.status === 401 || response.status === 403) {
      throw new Error('Accès à l’API refusé. Vérifiez votre clé API et l’hôte autorisé.');
    }
    throw new Error(`Erreur de l’API (code ${response.status}).`);
  }

  const payload = await response.json();
  const objects = payload?.data?.objects || [];

  if (objects.length === 0) {
    throw new NotFoundError();
  }

  return objects[0];
}

class NotFoundError extends Error {}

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
    if (error instanceof NotFoundError) {
      showError('Aucun résultat trouvé pour cette recherche. Veuillez vérifier l’orthographe.');
    } else if (error instanceof TypeError) {
      showError('Connexion impossible. Veuillez vérifier votre accès à internet.');
    } else {
      showError(error.message || 'Une erreur inattendue est survenue.');
    }
    console.error('Atlas Mondial — échec de la recherche :', error);
  }
});
