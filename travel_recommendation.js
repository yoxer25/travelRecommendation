// ============ VARIABLES GLOBALES ============
let travelData = null;

// ============ TAREA 6: CARGAR DATOS CON FETCH API ============
async function loadTravelData() {
    try {
        const response = await fetch('travel_recommendation_api.json');
        if (!response.ok) {
            throw new Error('Error al cargar los datos');
        }
        travelData = await response.json();
        console.log('Datos cargados correctamente:', travelData);
    } catch (error) {
        console.error('Error al cargar el JSON:', error);
    }
}

// Cargar datos al iniciar la página
loadTravelData();

// ============ TAREAS 7-8: BÚSQUEDA POR PALABRAS CLAVE ============
function normalizeKeyword(keyword) {
    return keyword.trim().toLowerCase();
}

function findRecommendations(keyword) {
    const normalized = normalizeKeyword(keyword);

    if (!travelData) {
        return { type: 'error', message: 'No se pudieron cargar los datos.' };
    }

    // Buscar playas: "playa", "playas", "beach", "beaches"
    if (normalized === 'playa' || normalized === 'playas' || normalized === 'beach' || normalized === 'beaches') {
        return { type: 'beaches', results: travelData.beaches };
    }

    // Buscar templos: "templo", "templos", "temple", "temples"
    if (normalized === 'templo' || normalized === 'templos' || normalized === 'temple' || normalized === 'temples') {
        return { type: 'temples', results: travelData.temples };
    }

    // Buscar países: "país", "países", "country", "countries"
    if (normalized === 'país' || normalized === 'países' || normalized === 'pais' || normalized === 'paisses' || normalized === 'country' || normalized === 'countries') {
        // Mostrar todas las ciudades de todos los países
        const allCities = [];
        travelData.countries.forEach(country => {
            country.cities.forEach(city => {
                allCities.push({ ...city, countryName: country.name });
            });
        });
        return { type: 'countries', results: allCities };
    }

    // Buscar por nombre de país específico
    const country = travelData.countries.find(
        c => c.name.toLowerCase() === normalized
    );
    if (country) {
        return { type: 'country', results: country.cities, countryName: country.name };
    }

    return { type: 'none', message: 'No se encontraron resultados para "' + keyword + '". Prueba con: playa, templo, país, Australia, Japan o Brazil.' };
}

// ============ RENDERIZAR RESULTADOS ============
function renderResults(data) {
    const grid = document.getElementById('resultsGrid');
    const title = document.getElementById('resultsTitle');
    grid.innerHTML = '';

    if (data.type === 'error' || data.type === 'none') {
        title.textContent = data.message;
        return;
    }

    // Título según tipo de búsqueda
    const titles = {
        beaches: '🏖️ Recomendaciones de Playas',
        temples: '🛕 Recomendaciones de Templos',
        countries: '🌍 Recomendaciones de Países',
        country: `🌍 Ciudades en ${data.countryName}`
    };
    title.textContent = titles[data.type] || 'Resultados';

    // Crear tarjetas para cada resultado
    data.results.forEach(item => {
        const card = document.createElement('div');
        card.className = 'result-card';

        const img = document.createElement('img');
        img.src = `images/${item.imageUrl.replace('enter_your_image_for_', '').replace('.jpg', '')}.jpg`;
        img.alt = item.name;
        img.onerror = function() {
            this.src = 'https://via.placeholder.com/400x200?text=' + encodeURIComponent(item.name);
        };

        const body = document.createElement('div');
        body.className = 'card-body';

        const h3 = document.createElement('h3');
        h3.textContent = item.name;

        const p = document.createElement('p');
        p.textContent = item.description;

        body.appendChild(h3);
        body.appendChild(p);

        // Tarea 10: Hora local del país
        const timeDiv = document.createElement('div');
        timeDiv.className = 'local-time';
        timeDiv.textContent = '🕐 Hora local: ' + getLocalTime(item.name);
        body.appendChild(timeDiv);

        card.appendChild(img);
        card.appendChild(body);
        grid.appendChild(card);
    });
}

// ============ TAREA 10: HORA LOCAL DEL PAÍS ============
function getLocalTime(placeName) {
    const timeZones = {
        'sydney': 'Australia/Sydney',
        'melbourne': 'Australia/Melbourne',
        'tokyo': 'Asia/Tokyo',
        'kyoto': 'Asia/Tokyo',
        'rio': 'America/Sao_Paulo',
        'são paulo': 'America/Sao_Paulo',
        'sao paulo': 'America/Sao_Paulo',
        'angkor': 'Asia/Phnom_Penh',
        'taj mahal': 'Asia/Kolkata',
        'bora bora': 'Pacific/Gambier',
        'copacabana': 'America/Sao_Paulo'
    };

    const normalized = placeName.toLowerCase();
    let timeZone = 'UTC';

    for (const key in timeZones) {
        if (normalized.includes(key)) {
            timeZone = timeZones[key];
            break;
        }
    }

    try {
        const options = {
            timeZone: timeZone,
            hour12: true,
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric'
        };
        return new Date().toLocaleTimeString('es-ES', options);
    } catch (e) {
        return 'N/D';
    }
}

// ============ TAREA 9: BOTÓN DE RESTABLECER ============
function clearResults() {
    document.getElementById('searchInput').value = '';
    document.getElementById('resultsGrid').innerHTML = '';
    document.getElementById('resultsTitle').textContent = '';
}

// ============ EVENTOS ============
document.getElementById('searchBtn').addEventListener('click', function() {
    const keyword = document.getElementById('searchInput').value;
    if (keyword.trim() === '') {
        renderResults({ type: 'none', message: 'Escribe una palabra clave para buscar.' });
        return;
    }
    const results = findRecommendations(keyword);
    renderResults(results);
});

// También buscar con Enter
document.getElementById('searchInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        document.getElementById('searchBtn').click();
    }
});

document.getElementById('resetBtn').addEventListener('click', clearResults);   