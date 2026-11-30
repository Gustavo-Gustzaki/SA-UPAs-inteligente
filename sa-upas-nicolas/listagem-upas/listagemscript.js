const cidade = document.getElementById("cidade");
const unidadesDisponiveis = document.getElementById("unidades-disponiveis");
const listaDisponiveis = document.getElementById("lista-disponiveis");
const listaUpas = document.getElementById("lista-upas");

const nomeUpa = document.getElementById("nome-upa");
const imagemUpa = document.getElementById("imagem-upa");
const informacaoUpa = document.getElementById("informacao-upa");
const adicionarUpa = document.getElementById("adicionar-upa");
const detalhesUpa = document.getElementById("detalhes-upa");
const mensagem = document.getElementById("mensagem");

const abrirMenu = document.getElementById("abrir-menu");
const menu = document.getElementById("menu");

const upas = [
    {
        id: 1,
        nome: "PA Norte",
        cidade: "joinville",
        bairro: "Costa e Silva",
        endereco: "Rua Guilherme, 640",
        funcionamento: "24 horas",
        telefone: "(47) 3419-9150",
        atendimento: "Urgência e emergência",
        imagem: "imagens/pa-norte.jpg"
    },
    {
        id: 2,
        nome: "UPA Leste",
        cidade: "joinville",
        bairro: "Aventureiro",
        endereco: "Rua Mafalda Laurindo, 262",
        funcionamento: "24 horas",
        telefone: "(47) 3435-4221",
        atendimento: "Urgência e emergência",
        imagem: "imagens/upa-leste.jpg"
    },
    {
        id: 3,
        nome: "UPA Sul",
        cidade: "joinville",
        bairro: "João Costa",
        endereco: "Rua Monsenhor Gercino, s/n",
        funcionamento: "24 horas",
        telefone: "(47) 3466-0055",
        atendimento: "Urgência e emergência",
        imagem: "imagens/upa-sul.jpg"
    }
];

let upaSelecionada = null;

let upasSalvas = JSON.parse(localStorage.getItem("upasSalvas")) || [];

function salvarDados() {

    localStorage.setItem("upasSalvas", JSON.stringify(upasSalvas));

}

function mostrarDisponiveis() {

    listaDisponiveis.innerHTML = "";

    if (cidade.value === "") {

        unidadesDisponiveis.hidden = true;

        return;

    }

    unidadesDisponiveis.hidden = false;

    const unidades = upas.filter(function (upa) {

        return upa.cidade === cidade.value;

    });

    unidades.forEach(function (upa) {

        const item = document.createElement("li");
        const botao = document.createElement("button");
        const descricao = document.createElement("span");

        botao.type = "button";

        botao.classList.add("selecionar-upa");

        botao.textContent = upa.nome;

        descricao.textContent = upa.bairro + " — " + upa.funcionamento;

        botao.appendChild(descricao);

        botao.setAttribute("aria-pressed", "false");

        if (upaSelecionada && upaSelecionada.id === upa.id) {

            botao.classList.add("selecionada");

            botao.setAttribute("aria-pressed", "true");

        }

        botao.addEventListener("click", function () {

            selecionarUpa(upa);

        });

        item.appendChild(botao);

        listaDisponiveis.appendChild(item);

    });

}

function selecionarUpa(upa) {

    upaSelecionada = upa;

    nomeUpa.textContent = upa.nome;

    imagemUpa.src = upa.imagem;

    imagemUpa.alt = "Imagem da unidade " + upa.nome;

    informacaoUpa.innerHTML = `
        <strong>Bairro:</strong> ${upa.bairro}<br>
        <strong>Endereço:</strong> ${upa.endereco}<br>
        <strong>Cidade:</strong> Joinville - SC<br>
        <strong>Funcionamento:</strong> ${upa.funcionamento}<br>
        <strong>Telefone:</strong> ${upa.telefone}<br>
        <strong>Atendimento:</strong> ${upa.atendimento}
    `;

    const jaSalva = upasSalvas.includes(upa.id);

    adicionarUpa.disabled = jaSalva;

    if (jaSalva) {

        adicionarUpa.textContent = "UPA já adicionada";

    } else {

        adicionarUpa.textContent = "Adicionar UPA";

    }

    mensagem.textContent = "";

    mostrarDisponiveis();

    mostrarSalvas();

    detalhesUpa.focus({ preventScroll: true });

    detalhesUpa.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}

function mostrarSalvas() {

    listaUpas.innerHTML = "";

    if (upasSalvas.length === 0) {

        const item = document.createElement("li");

        item.textContent = "Nenhuma UPA adicionada.";

        listaUpas.appendChild(item);

        return;

    }

    upasSalvas.forEach(function (id) {

        const upa = upas.find(function (unidade) {

            return unidade.id === id;

        });

        if (!upa) {

            return;

        }

        const item = document.createElement("li");
        const visualizar = document.createElement("button");
        const remover = document.createElement("button");

        visualizar.type = "button";

        visualizar.classList.add("visualizar-upa");

        visualizar.textContent = upa.nome;

        visualizar.setAttribute("aria-label", "Visualizar " + upa.nome);

        if (upaSelecionada && upaSelecionada.id === upa.id) {

            visualizar.classList.add("selecionada");

        }

        visualizar.addEventListener("click", function () {

            selecionarUpa(upa);

        });

        remover.type = "button";

        remover.classList.add("remover-upa");

        remover.textContent = "Remover";

        remover.setAttribute("aria-label", "Remover " + upa.nome);

        remover.addEventListener("click", function () {

            removerUpa(upa.id);

        });

        item.appendChild(visualizar);

        item.appendChild(remover);

        listaUpas.appendChild(item);

    });

}

function adicionarUnidade() {

    if (!upaSelecionada) {

        return;

    }

    if (upasSalvas.includes(upaSelecionada.id)) {

        mensagem.textContent = "Esta UPA já está adicionada.";

        return;

    }

    upasSalvas.push(upaSelecionada.id);

    salvarDados();

    mostrarSalvas();

    adicionarUpa.disabled = true;

    adicionarUpa.textContent = "UPA já adicionada";

    mensagem.textContent = upaSelecionada.nome + " adicionada com sucesso.";

    document.getElementById("titulo-salvas").focus();

}

function removerUpa(id) {

    const upa = upas.find(function (unidade) {

        return unidade.id === id;

    });

    upasSalvas = upasSalvas.filter(function (upaId) {

        return upaId !== id;

    });

    salvarDados();

    mostrarSalvas();

    if (upaSelecionada && upaSelecionada.id === id) {

        adicionarUpa.disabled = false;

        adicionarUpa.textContent = "Adicionar UPA";

    }

    mensagem.textContent = upa.nome + " removida com sucesso.";

    document.getElementById("titulo-salvas").focus();

}

cidade.addEventListener("change", mostrarDisponiveis);

adicionarUpa.addEventListener("click", adicionarUnidade);

abrirMenu.addEventListener("click", function () {

    menu.showModal();

    abrirMenu.setAttribute("aria-expanded", "true");

});

menu.addEventListener("close", function () {

    abrirMenu.setAttribute("aria-expanded", "false");

    abrirMenu.focus();

});

mostrarDisponiveis();

mostrarSalvas();