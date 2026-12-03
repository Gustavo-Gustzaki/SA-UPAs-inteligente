const painel = document.getElementById('painel-resultado');

if (typeof L === 'undefined') {
    painel.textContent = '⚠️ Não foi possível carregar o mapa.';
} else {
    iniciarMapa();
}

function iniciarMapa() {
    const mapa = L.map('mapa-upas').setView([-26.3045, -48.8487], 12);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
        maxZoom: 16
      }).addTo(mapa);

    const upas = [
        { id: 'norte', nome: 'PA Norte', end: 'Rua Guilherme, 640 - Costa e Silva', lat: -26.2736, lng: -48.8687 },
        { id: 'leste', nome: 'UPA Leste', end: 'Rua Mafalda Laurindo, 262 - Aventureiro', lat: -26.2562, lng: -48.8153 },
        { id: 'sul', nome: 'UPA Sul', end: 'Rua Monsenhor Gercino, s/n - João Costa', lat: -26.3421, lng: -48.8364 }
    ];

    upas.forEach(upa => {
        L.marker([upa.lat, upa.lng])
            .addTo(mapa)
            .bindPopup('<b>' + upa.nome + '</b><br>' + upa.end);
    });

    if (!('geolocation' in navigator)) {
        painel.textContent = '⚠️ Seu navegador não suporta geolocalização.';
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (posicao) => {
            const userLat = posicao.coords.latitude;
            const userLng = posicao.coords.longitude;

            L.circleMarker([userLat, userLng], {
                radius: 8,
                fillColor: '#2563eb',
                color: '#ffffff',
                weight: 2,
                fillOpacity: 1
            })
                .addTo(mapa)
                .bindPopup('<b>Você está aqui</b>')
                .openPopup();

            try {
                await calcularMelhorUPA(mapa, upas, userLat, userLng);
            } catch {
                painel.textContent = '⚠️ Não foi possível comparar as rotas até as UPAs.';
            }
        },
        () => {
            painel.textContent = '⚠️ Permita o acesso à localização no navegador para calcularmos a rota mais rápida até uma UPA.';
        }
    );
}

async function calcularMelhorUPA(mapa, upas, userLat, userLng) {
    const resultados = [];

    for (const upa of upas) {
        const origem = userLng + ',' + userLat;
        const destino = upa.lng + ',' + upa.lat;
        const url = 'https://router.project-osrm.org/route/v1/driving/' +
            origem + ';' + destino + '?overview=full&geometries=geojson';
        const resposta = await fetch(url);
        if (!resposta.ok) {
            throw new Error('Falha ao consultar o serviço de rotas.');
        }
        const dados = await resposta.json();

        if (dados.routes && dados.routes.length > 0) {
            const rota = dados.routes[0];
            resultados.push({
                ...upa,
                distanciaKm: (rota.distance / 1000).toFixed(1),
                duracao: rota.duration,
                duracaoMin: Math.round(rota.duration / 60),
                geometria: rota.geometry
            });
        }
    }

    resultados.sort((a, b) => a.duracao - b.duracao);
    const melhor = resultados[0];
    if (!melhor) {
        painel.textContent = '⚠️ Nenhuma rota de carro até as UPAs foi encontrada.';
        return;
    }

    const camadaRota = L.geoJSON(melhor.geometria, {
        style: { color: '#16a34a', weight: 5, opacity: 0.85 }
    }).addTo(mapa);

    mapa.fitBounds(camadaRota.getBounds(), { padding: [40, 40] });

    const outrasUpasHtml = resultados
        .slice(1)
        .map(upa => '• ' + upa.nome + ': ' + upa.distanciaKm + ' km (~' + upa.duracaoMin + ' min)')
        .join('<br>');

    painel.innerHTML = [
        '<div class="melhor-opcao">',
        '    <span class="badge-melhor">MELHOR OPÇÃO</span>',
        '    <strong class="upa-titulo">' + melhor.nome + '</strong>',
        '    — <b>' + melhor.distanciaKm + ' km</b> (aprox. ' + melhor.duracaoMin + ' min)',
        '    <span class="upa-endereco">' + melhor.end + '</span>',
        '</div>',
        '<hr class="divisor">',
        '<div class="comparativo-lista">',
        '    <strong>Comparativo das outras unidades:</strong><br>',
        outrasUpasHtml || 'Nenhuma outra rota encontrada.',
        '</div>'
    ].join('\n');
}
