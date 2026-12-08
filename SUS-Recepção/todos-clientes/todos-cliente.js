
document.addEventListener("DOMContentLoaded", function () {

    /* ==========================================================
       ELEMENTOS
    ========================================================== */

    const listaClientes = document.getElementById("lista-clientes");

    const pesquisa = document.getElementById("pesquisa-cliente");

    const filtroRisco = document.getElementById("filtro-risco");

    const totalClientes = document.getElementById("total-clientes");

    const totalCadastros = document.getElementById("total-cadastros");

    const totalTriagens = document.getElementById("total-triagens");

    const mensagemVazia = document.getElementById("mensagem-vazia");

    const quantidadeExibida = document.getElementById("quantidade-exibida");

    const modal = document.getElementById("modal-cliente");

    const dadosCliente = document.getElementById("dados-cliente");

    const fecharModal = document.getElementById("fechar-modal");

    const botaoFechar = document.getElementById("botao-fechar");


    /* ==========================================================
       OBTER CLIENTES DO LOCALSTORAGE
    ========================================================== */

    function obterClientes() {

        try {

            const clientes = JSON.parse(
                localStorage.getItem("clientes") || "[]"
            );

            return Array.isArray(clientes) ? clientes : [];

        } catch (erro) {

            console.error("Erro ao carregar clientes:", erro);

            return [];

        }

    }


    /* ==========================================================
       NORMALIZAR TEXTO
    ========================================================== */

    function normalizarTexto(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }


    /* ==========================================================
       OBTER CLASSIFICAÇÃO
    ========================================================== */

    function obterRisco(cliente) {

        return cliente.periculosidade || "Não definida";

    }


    /* ==========================================================
       ATUALIZAR INDICADORES
    ========================================================== */

    function atualizarIndicadores(clientes) {

        totalClientes.textContent = clientes.length;

        totalCadastros.textContent = clientes.length;

        const triagens = clientes.filter(function (cliente) {

            const risco = normalizarTexto(obterRisco(cliente));

            return risco !== "" && risco !== "nao definida";

        });

        totalTriagens.textContent = triagens.length;

    }


    /* ==========================================================
       CRIAR CÉLULA
    ========================================================== */

    function criarCelula(texto) {

        const td = document.createElement("td");

        td.textContent = texto || "Não informado";

        return td;

    }


    /* ==========================================================
       CRIAR CLASSIFICAÇÃO
    ========================================================== */

    function criarClassificacao(cliente) {

        const risco = obterRisco(cliente);

        const span = document.createElement("span");

        span.classList.add("risco");

        const classe = normalizarTexto(risco)
            .replace(/\s+/g, "-");

        if (["baixa", "moderada", "alta", "urgente"].includes(classe)) {

            span.classList.add(classe);

        } else {

            span.classList.add("nao-definida");

        }

        span.textContent = risco;

        return span;

    }


    /* ==========================================================
       CRIAR LINHA DO PACIENTE
    ========================================================== */

    function criarLinha(cliente) {

        const tr = document.createElement("tr");

        /* NOME */

        const tdNome = document.createElement("td");

        const nomeContainer = document.createElement("div");

        nomeContainer.classList.add("nome-paciente");

        const avatar = document.createElement("div");

        avatar.classList.add("avatar-paciente");

        const nomeCompleto = (
            `${cliente.nome || ""} ${cliente.sobrenome || ""}`
        ).trim() || "Sem nome";

        avatar.textContent = nomeCompleto.charAt(0).toUpperCase();

        const nome = document.createElement("strong");

        nome.textContent = nomeCompleto;

        nomeContainer.appendChild(avatar);

        nomeContainer.appendChild(nome);

        tdNome.appendChild(nomeContainer);


        /* CPF */

        const tdCpf = criarCelula(cliente.cpf);


        /* IDADE */

        const idade = cliente.idade !== undefined &&
                      cliente.idade !== null &&
                      cliente.idade !== ""
            ? `${cliente.idade} anos`
            : "Não informada";

        const tdIdade = criarCelula(idade);


        /* TELEFONE */

        const tdTelefone = criarCelula(cliente.telefone);


        /* CLASSIFICAÇÃO */

        const tdRisco = document.createElement("td");

        tdRisco.appendChild(criarClassificacao(cliente));


        /* AÇÕES */

        const tdAcoes = document.createElement("td");

        const botao = document.createElement("button");

        botao.type = "button";

        botao.classList.add("botao-visualizar");

        botao.textContent = "Visualizar";

        botao.dataset.id = String(cliente.id);

        tdAcoes.appendChild(botao);


        /* ADICIONAR À LINHA */

        tr.appendChild(tdNome);

        tr.appendChild(tdCpf);

        tr.appendChild(tdIdade);

        tr.appendChild(tdTelefone);

        tr.appendChild(tdRisco);

        tr.appendChild(tdAcoes);

        return tr;

    }


    /* ==========================================================
       RENDERIZAR CLIENTES
    ========================================================== */

    function renderizarClientes() {

        const clientes = obterClientes();

        const termo = normalizarTexto(pesquisa.value);

        const riscoSelecionado = normalizarTexto(filtroRisco.value);

        /* ATUALIZAR INDICADORES */

        atualizarIndicadores(clientes);


        /* FILTRAR CLIENTES */

        const clientesFiltrados = clientes.filter(function (cliente) {

            const nomeCompleto = normalizarTexto(
                `${cliente.nome || ""} ${cliente.sobrenome || ""}`
            );

            const cpf = String(cliente.cpf || "");

            const cpfNumeros = cpf.replace(/\D/g, "");

            const termoNumeros = termo.replace(/\D/g, "");

            const correspondePesquisa =
                nomeCompleto.includes(termo) ||
                cpf.includes(termo) ||
                (termoNumeros && cpfNumeros.includes(termoNumeros));

            const risco = normalizarTexto(obterRisco(cliente));

            const correspondeRisco =
                !riscoSelecionado ||
                risco === riscoSelecionado;

            return correspondePesquisa && correspondeRisco;

        });


        /* LIMPAR TABELA */

        listaClientes.innerHTML = "";


        /* MOSTRAR MENSAGEM VAZIA */

        if (clientesFiltrados.length === 0) {

            mensagemVazia.classList.add("visivel");

        } else {

            mensagemVazia.classList.remove("visivel");

        }


        /* ADICIONAR CLIENTES */

        clientesFiltrados.forEach(function (cliente) {

            const linha = criarLinha(cliente);

            listaClientes.appendChild(linha);

        });


        /* QUANTIDADE EXIBIDA */

        quantidadeExibida.textContent =
            `Exibindo ${clientesFiltrados.length} de ${clientes.length} pacientes`;

    }


    /* ==========================================================
       VISUALIZAR DADOS DO PACIENTE
    ========================================================== */

    function visualizarCliente(id) {

        const clientes = obterClientes();

        const cliente = clientes.find(function (item) {

            return String(item.id) === String(id);

        });

        if (!cliente) {

            alert("Paciente não encontrado.");

            return;

        }


        const nomeCompleto = (
            `${cliente.nome || ""} ${cliente.sobrenome || ""}`
        ).trim();


        /* CAMPOS DO MODAL */

        const campos = [

            {
                titulo: "Nome completo",
                valor: nomeCompleto
            },

            {
                titulo: "CPF",
                valor: cliente.cpf
            },

            {
                titulo: "Idade",
                valor: cliente.idade ? `${cliente.idade} anos` : ""
            },

            {
                titulo: "Telefone",
                valor: cliente.telefone
            },

            {
                titulo: "CEP",
                valor: cliente.cep
            },

            {
                titulo: "Rua",
                valor: cliente.rua
            },

            {
                titulo: "Número",
                valor: cliente.numero
            },

            {
                titulo: "Bairro",
                valor: cliente.bairro
            },

            {
                titulo: "Cidade",
                valor: cliente.cidade
            },

            {
                titulo: "Classificação de risco",
                valor: obterRisco(cliente)
            },

            {
                titulo: "Data do cadastro",
                valor: cliente.criadoEm
            },

            {
                titulo: "Observações",
                valor: cliente.observacoes,
                completo: true
            },

            {
                titulo: "Observações da triagem",
                valor: cliente.observacaoPericulosidade,
                completo: true
            }

        ];


        /* LIMPAR MODAL */

        dadosCliente.innerHTML = "";


        /* PREENCHER MODAL */

        campos.forEach(function (campo) {

            const item = document.createElement("div");

            item.classList.add("dado-item");

            if (campo.completo) {

                item.classList.add("completo");

            }

            const titulo = document.createElement("small");

            titulo.textContent = campo.titulo;

            const valor = document.createElement("strong");

            valor.textContent = campo.valor || "Não informado";

            item.appendChild(titulo);

            item.appendChild(valor);

            dadosCliente.appendChild(item);

        });


        /* ABRIR MODAL */

        modal.classList.add("aberto");

    }


    /* ==========================================================
       FECHAR MODAL
    ========================================================== */

    function fecharJanela() {

        modal.classList.remove("aberto");

    }

    fecharModal.addEventListener("click", fecharJanela);

    botaoFechar.addEventListener("click", fecharJanela);


    /* FECHAR CLICANDO FORA */

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {

            fecharJanela();

        }

    });


    /* FECHAR COM ESC */

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            fecharJanela();

        }

    });


    /* ==========================================================
       CLIQUE NO BOTÃO VISUALIZAR
    ========================================================== */

    listaClientes.addEventListener("click", function (event) {

        const botao = event.target.closest(".botao-visualizar");

        if (!botao) return;

        visualizarCliente(botao.dataset.id);

    });


    /* ==========================================================
       PESQUISA
    ========================================================== */

    pesquisa.addEventListener("input", function () {

        renderizarClientes();

    });


    /* ==========================================================
       FILTRO DE CLASSIFICAÇÃO
    ========================================================== */

    filtroRisco.addEventListener("change", function () {

        renderizarClientes();

    });


    /* ==========================================================
       ATUALIZAÇÃO ENTRE PÁGINAS
    ========================================================== */

    window.addEventListener("storage", function (event) {

        if (event.key === "clientes") {

            renderizarClientes();

        }

    });


    /* ==========================================================
       INICIALIZAÇÃO
    ========================================================== */

    renderizarClientes();

    console.log("Página de clientes iniciada.");

    console.log("Pacientes carregados:", obterClientes());

});
