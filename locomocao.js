const painel = document.getElementById('painel-resultado');

if (typeof L === 'undefined') {
    painel.textContent = 'Não foi possível carregar o mapa.';
} else {
    iniciarMapa();
}

function iniciarMapa() {
    const mapa = L.map('mapa-upas').setView([-26.3045, -48.8487], 12);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
        maxZoom: 16
    }).addTo(mapa);
    mapa.attributionControl.addAttribution('Busca e rotas: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');

    const upas = [
        { nome: 'PA Norte', end: 'Rua Guilherme, 640 - Costa e Silva', lat: -26.2736, lng: -48.8687, filaTotal: 25, medicos: 4, pacientesPorHora: 18, multHorario: 1.5, multPlantao: 1.0 },
        { nome: 'UPA Leste', end: 'Rua Mafalda Laurindo, 262 - Aventureiro', lat: -26.2562, lng: -48.8153, filaTotal: 10, medicos: 2, pacientesPorHora: 8, multHorario: 1.5, multPlantao: 1.0 },
        { nome: 'UPA Sul', end: 'Rua Monsenhor Gercino, s/n - João Costa', lat: -26.3421, lng: -48.8364, filaTotal: 35, medicos: 3, pacientesPorHora: 20, multHorario: 1.5, multPlantao: 0.5 }
    ];

    upas.forEach((upa) => {
        L.marker([upa.lat, upa.lng], { alt: upa.nome })
            .addTo(mapa)
            .bindPopup(`<strong>${upa.nome}</strong><br>${upa.end}`);
    });

    const formulario = document.getElementById('controles-mapa');
    const campoOrigem = document.getElementById('origem-mapa');
    const buscar = document.getElementById('buscar-origem');
    const gps = document.getElementById('usar-gps');
    const urgente = document.getElementById('caso-urgente');
    const buscas = new Map();
    let ultimaBusca = -Infinity;
    let consultando = false;
    let marcadorOrigem;
    let camadaRota;
    let rotas = [];

    function atualizarRanking() {
        if (!rotas.length) return;

        const ranking = calcularMelhorUPA(rotas, urgente.checked);
        camadaRota?.remove();
        camadaRota = L.geoJSON(ranking[0].geometria, {
            style: { className: 'rota-upa', weight: 5, opacity: 0.9 }
        }).addTo(mapa);
        mapa.fitBounds(camadaRota.getBounds().extend(marcadorOrigem.getLatLng()), {
            padding: [24, 24],
            maxZoom: 16
        });

        const titulo = document.createElement('h2');
        titulo.textContent = 'Ranking simulado';
        const lista = document.createElement('ol');
        lista.className = 'ranking-upas';

        ranking.forEach((upa, indice) => {
            const item = document.createElement('li');
            const nome = document.createElement('strong');
            const endereco = document.createElement('span');
            const detalhes = document.createElement('span');
            nome.textContent = indice === 0 ? `${upa.nome} · rota exibida` : upa.nome;
            endereco.textContent = upa.end;
            detalhes.textContent = `${upa.distanciaKm.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} km · ${upa.caminhoMin} min de carro · Fila prevista: ${upa.filaNaChegada} · Score: ${upa.score.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/10`;
            item.append(nome, endereco, detalhes);
            lista.append(item);
        });

        painel.replaceChildren(titulo, lista);
        if (ranking.length < upas.length) {
            const aviso = document.createElement('p');
            const indisponiveis = upas.filter((upa) => !ranking.some((item) => item.nome === upa.nome));
            aviso.textContent = `Comparação parcial. Sem rota disponível para: ${indisponiveis.map((upa) => upa.nome).join(', ')}.`;
            painel.append(aviso);
        }
    }

    async function consultarOrigem(obterOrigem, mensagem) {
        if (consultando) return;

        consultando = true;
        buscar.disabled = gps.disabled = true;
        rotas = [];
        marcadorOrigem?.remove();
        camadaRota?.remove();
        painel.textContent = mensagem;

        try {
            const { lat, lng, rotulo } = await obterOrigem();
            marcadorOrigem = L.circleMarker([lat, lng], {
                className: 'marcador-origem', radius: 8, weight: 2, fillOpacity: 1
            }).addTo(mapa).bindPopup(rotulo);
            mapa.setView([lat, lng], 12);
            painel.textContent = 'Consultando rotas de carro até as três unidades…';

            const respostas = await Promise.allSettled(upas.map((upa) => consultarRota(upa, lat, lng)));
            rotas = respostas.filter((resposta) => resposta.status === 'fulfilled').map((resposta) => resposta.value);
            if (!rotas.length) {
                painel.textContent = 'Nenhuma rota de carro disponível. Tente outra origem ou consulte novamente.';
                return;
            }

            atualizarRanking();
        } catch (erro) {
            painel.textContent = erro.message;
        } finally {
            consultando = false;
            buscar.disabled = gps.disabled = false;
        }
    }

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        if (consultando) return;

        const termo = campoOrigem.value.trim();
        if (!termo) {
            painel.textContent = 'Digite um bairro ou endereço em Joinville.';
            campoOrigem.focus();
            return;
        }

        consultarOrigem(async () => {
            const chave = termo.toLocaleLowerCase('pt-BR');
            if (!buscas.has(chave)) {
                if (performance.now() - ultimaBusca < 1000) {
                    throw new Error('Aguarde um instante antes de buscar novamente.');
                }

                ultimaBusca = performance.now();
                const consulta = encodeURIComponent(termo + ', Joinville, SC, Brasil');
                let resultados;
                try {
                    resultados = await consultarJson(`https://nominatim.openstreetmap.org/search?format=json&q=${consulta}&limit=1`);
                } catch {
                    throw new Error('A busca de endereços está indisponível. Tente novamente ou use Meu GPS.');
                }

                buscas.set(chave, resultados[0] ?? null);
            }

            const local = buscas.get(chave);
            if (!local) throw new Error('Endereço não encontrado. Tente outro termo ou use Meu GPS.');

            const lat = Number(local.lat);
            const lng = Number(local.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
                throw new Error('A busca retornou uma localização inválida. Tente outro termo ou use Meu GPS.');
            }

            return { lat, lng, rotulo: 'Origem buscada' };
        }, 'Buscando o endereço em Joinville…');
    });

    gps.addEventListener('click', () => {
        consultarOrigem(obterLocalizacaoGps, 'Obtendo sua localização…');
    });

    urgente.addEventListener('change', atualizarRanking);
    buscar.disabled = gps.disabled = urgente.disabled = false;
}

function obterLocalizacaoGps() {
    if (!navigator.geolocation) {
        return Promise.reject(new Error('GPS indisponível neste navegador. Busque um bairro ou endereço.'));
    }

    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude, rotulo: 'Sua localização' }),
            () => reject(new Error('Não foi possível obter sua localização. Confira a permissão do navegador ou busque um endereço.')),
            { timeout: 10000 }
        );
    });
}

async function consultarJson(url) {
    const resposta = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!resposta.ok) throw new Error('Serviço indisponível.');
    return resposta.json();
}

async function consultarRota(upa, userLat, userLng) {
    const url = `https://router.project-osrm.org/route/v1/driving/${userLng},${userLat};${upa.lng},${upa.lat}?overview=full&geometries=geojson`;
    const dados = await consultarJson(url);
    const rota = dados.routes?.[0];

    if (!rota?.geometry || !Number.isFinite(rota.duration) || !Number.isFinite(rota.distance)) {
        throw new Error('Rota indisponível.');
    }

    const distanciaKm = Number((rota.distance / 1000).toFixed(1));
    return {
        ...upa,
        caminhoMin: Math.round(rota.duration / 60),
        distanciaKm,
        custo: distanciaKm,
        geometria: rota.geometry
    };
}

function calcularMelhorUPA(upas, isUrgente) {
    const upasComPotencial = upas.map((upa) => {
        const tempoHoras = upa.caminhoMin / 60;
        const fatorGravidade = isUrgente ? 0.20 : 1.0;

        const filaInicial = upa.filaTotal * fatorGravidade;
        const novosPacientes = upa.pacientesPorHora * upa.multHorario * fatorGravidade * tempoHoras;
        const pacientesAtendidos = upa.medicos * 0.95 * upa.multPlantao * tempoHoras;

        const potencial = Math.max(0, filaInicial + novosPacientes - pacientesAtendidos);
        return { ...upa, potencial };
    });

    const minMax = (campo) => {
        const valores = upasComPotencial.map((u) => u[campo]);
        return { min: Math.min(...valores), max: Math.max(...valores) };
    };

    const limCaminho = minMax('caminhoMin');
    const limPotencial = minMax('potencial');
    const limCusto = minMax('custo');
    const maxMedicos = Math.max(...upasComPotencial.map((u) => u.medicos));

    const notaInversa = (valor, { min, max }) => {
        if (max === min) return 10;
        return 10 * ((max - valor) / (max - min));
    };

    return upasComPotencial
        .map((upa) => {
            if (upa.medicos === 0) return { ...upa, filaNaChegada: Math.round(upa.potencial), score: 0 };

            const nCaminho = notaInversa(upa.caminhoMin, limCaminho);
            const nPotencial = notaInversa(upa.potencial, limPotencial);
            const nMedicos = maxMedicos === 0 ? 0 : 10 * (upa.medicos / maxMedicos);
            const nCusto = notaInversa(upa.custo, limCusto);

            const score =
                nCaminho * 0.40 +
                nPotencial * 0.30 +
                nMedicos * 0.20 +
                nCusto * 0.10;

            return {
                ...upa,
                filaNaChegada: Math.round(upa.potencial),
                score: Number(score.toFixed(2)),
            };
        })
        .sort((a, b) => b.score - a.score);
}
