
document.addEventListener("DOMContentLoaded", function () {

    /* ==========================================================
       01. ELEMENTOS HTML
    ========================================================== */

    const listaTriagens = document.getElementById("lista-triagens");
    const pesquisa = document.getElementById("pesquisa-triagem");
    const filtroClassificacao = document.getElementById("filtro-classificacao");

    const totalTriagens = document.getElementById("total-triagens");
    const totalBaixo = document.getElementById("total-baixo");
    const totalAlto = document.getElementById("total-alto");

    const mensagemVazia = document.getElementById("mensagem-vazia");
    const quantidadeExibida = document.getElementById("quantidade-exibida");

    const modal = document.getElementById("modal-triagem");
    const dadosTriagem = document.getElementById("dados-triagem");

    const fecharModal = document.getElementById("fechar-modal");
    const botaoFechar = document.getElementById("botao-fechar");


    /* ==========================================================
       02. VERIFICAR ELEMENTOS
    ========================================================== */

    const elementos = [
        listaTriagens,
        pesquisa,
        filtroClassificacao,
        totalTriagens,
        totalBaixo,
        totalAlto,
        mensagemVazia,
        quantidadeExibida,
        modal,
        dadosTriagem,
        fecharModal,
        botaoFechar
    ];

    if (elementos.some(elemento => !elemento)) {
        console.error("Erro: elementos HTML das triagens não encontrados.");
        return;
    }


    /* ==========================================================
       03. OBTER TRIAGENS DO LOCALSTORAGE
    ========================================================== */

    function obterTriagens() {

        try {

            const dados = JSON.parse(
                localStorage.getItem("encaminhamentos") || "[]"
            );

            return Array.isArray(dados) ? dados : [];

        } catch (erro) {

            console.error("Erro ao carregar triagens:", erro);

            return [];

        }

    }


    /* ==========================================================
       04. FUNÇÕES AUXILIARES
    ========================================================== */

    function normalizar(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }


    function escaparHTML(texto) {

        return String(texto ?? "").replace(/[&<>"']/g, function (caractere) {

            const caracteres = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return caracteres[caractere];

        });

    }


    function obterNome(triagem) {

        return triagem.nomePaciente ||
            triagem.paciente ||
            "Paciente não informado";

    }


    function obterClassificacao(triagem) {

        return triagem.prioridade ||
            triagem.classificacao ||
            triagem.periculosidade ||
            "Não definida";

    }


    function obterData(triagem) {

        return triagem.data ||
            triagem.dataTriagem ||
            triagem.criadoEm ||
            "Não informada";

    }


    function obterResponsavel(triagem) {

        return triagem.responsavel ||
            triagem.nomeResponsavel ||
            triagem.nomeMedico ||
            triagem.medicoResponsavel ||
            "Não informado";

    }


    /* ==========================================================
       05. ATUALIZAR INDICADORES
    ========================================================== */

    function atualizarIndicadores(triagens) {

        totalTriagens.textContent = triagens.length;

        const baixo = triagens.filter(function (triagem) {

            return normalizar(obterClassificacao(triagem)) === "baixa";

        });

        const alto = triagens.filter(function (triagem) {

            const risco = normalizar(obterClassificacao(triagem));

            return risco === "alta" || risco === "urgente";

        });

        totalBaixo.textContent = baixo.length;

        totalAlto.textContent = alto.length;

    }


    /* ==========================================================
       06. CRIAR CLASSIFICAÇÃO
    ========================================================== */

    function criarClassificacao(triagem) {

        const risco = obterClassificacao(triagem);

        const span = document.createElement("span");

        span.classList.add("risco");

        const classe = normalizar(risco).replace(/\s+/g, "-");

        if (["baixa", "moderada", "alta", "urgente"].includes(classe)) {

            span.classList.add(classe);

        } else {

            span.classList.add("nao-definida");

        }

        span.textContent = risco;

        return span;

    }


    /* ==========================================================
       07. CRIAR LINHA DA TRIAGEM
    ========================================================== */

    function criarLinha(triagem) {

        const tr = document.createElement("tr");

        // PACIENTE

        const tdPaciente = document.createElement("td");

        const nomeContainer = document.createElement("div");

        nomeContainer.classList.add("nome-paciente");

        const avatar = document.createElement("div");

        avatar.classList.add("avatar-paciente");

        const nome = obterNome(triagem);

        avatar.textContent = nome.charAt(0).toUpperCase();

        const nomeTexto = document.createElement("strong");

        nomeTexto.textContent = nome;

        nomeContainer.appendChild(avatar);
        nomeContainer.appendChild(nomeTexto);

        tdPaciente.appendChild(nomeContainer);


        // DATA

        const tdData = document.createElement("td");

        tdData.textContent = obterData(triagem);


        // RESPONSÁVEL

        const tdResponsavel = document.createElement("td");

        tdResponsavel.textContent = obterResponsavel(triagem);


        // CLASSIFICAÇÃO

        const tdClassificacao = document.createElement("td");

        tdClassificacao.appendChild(criarClassificacao(triagem));


        // AÇÕES

        const tdAcoes = document.createElement("td");

        const botao = document.createElement("button");

        botao.type = "button";

        botao.classList.add("botao-visualizar");

        botao.textContent = "Visualizar";

        botao.dataset.id = String(triagem.id);

        tdAcoes.appendChild(botao);


        tr.appendChild(tdPaciente);
        tr.appendChild(tdData);
        tr.appendChild(tdResponsavel);
        tr.appendChild(tdClassificacao);
        tr.appendChild(tdAcoes);

        return tr;

    }


    /* ==========================================================
       08. RENDERIZAR TODAS AS TRIAGENS
    ========================================================== */

    function renderizarTriagens() {

        const triagens = obterTriagens();

        const termo = normalizar(pesquisa.value);

        const classificacaoSelecionada = normalizar(
            filtroClassificacao.value
        );

        atualizarIndicadores(triagens);

        const filtradas = triagens.filter(function (triagem) {

            const nome = normalizar(obterNome(triagem));

            const cpf = normalizar(triagem.cpf);

            const classificacao = normalizar(
                obterClassificacao(triagem)
            );

            const correspondePesquisa =
                nome.includes(termo) ||
                cpf.includes(termo);

            const correspondeClassificacao =
                !classificacaoSelecionada ||
                classificacao === classificacaoSelecionada;

            return correspondePesquisa && correspondeClassificacao;

        });

        listaTriagens.innerHTML = "";

        mensagemVazia.classList.toggle(
            "visivel",
            filtradas.length === 0
        );

        filtradas.slice().reverse().forEach(function (triagem) {

            listaTriagens.appendChild(criarLinha(triagem));

        });

        quantidadeExibida.textContent =
            `Exibindo ${filtradas.length} de ${triagens.length} triagens`;

    }


    /* ==========================================================
       09. VISUALIZAR TRIAGEM
    ========================================================== */

    function visualizarTriagem(id) {

        const triagens = obterTriagens();

        const triagem = triagens.find(function (item) {

            return String(item.id) === String(id);

        });

        if (!triagem) {

            alert("Triagem não encontrada.");

            return;

        }

        const campos = [

            ["Nome do paciente", obterNome(triagem)],
            ["CPF", triagem.cpf],
            ["Idade", triagem.idade ? triagem.idade + " anos" : ""],
            ["Telefone", triagem.telefone],
            ["Tipo de consulta", triagem.tipoConsulta],
            ["Sintomas", triagem.sintomas],
            ["Início dos sintomas", triagem.inicioSintomas],
            ["Temperatura", triagem.temperatura ? triagem.temperatura + " °C" : ""],
            ["Pressão arterial", triagem.pressao],
            ["Frequência cardíaca", triagem.frequencia ? triagem.frequencia + " bpm" : ""],
            ["Saturação", triagem.saturacao ? triagem.saturacao + "%" : ""],
            ["Intensidade da dor", triagem.dor],
            ["Classificação de risco", obterClassificacao(triagem)],
            ["Tempo estimado", triagem.tempoEstimado],
            ["UPA", triagem.upa],
            ["Especialidade", triagem.especialidade],
            ["Médico responsável", triagem.nomeMedico],
            ["Profissional responsável", obterResponsavel(triagem)],
            ["CRM", triagem.crm],
            ["Observações", triagem.observacoes, true],
            ["Data da triagem", obterData(triagem)]

        ];

        dadosTriagem.innerHTML = "";

        campos.forEach(function (campo) {

            const item = document.createElement("div");

            item.classList.add("dado-item");

            if (campo[2]) {
                item.classList.add("completo");
            }

            const titulo = document.createElement("small");

            titulo.textContent = campo[0];

            const valor = document.createElement("strong");

            valor.textContent = campo[1] || "Não informado";

            item.appendChild(titulo);
            item.appendChild(valor);

            dadosTriagem.appendChild(item);

        });

        modal.classList.add("aberto");

    }


    /* ==========================================================
       10. FECHAR MODAL
    ========================================================== */

    function fecharJanela() {

        modal.classList.remove("aberto");

    }

    fecharModal.addEventListener("click", fecharJanela);

    botaoFechar.addEventListener("click", fecharJanela);

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {

            fecharJanela();

        }

    });

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            fecharJanela();

        }

    });


    /* ==========================================================
       11. EVENTO DO BOTÃO VISUALIZAR
    ========================================================== */

    listaTriagens.addEventListener("click", function (event) {

        const botao = event.target.closest(".botao-visualizar");

        if (!botao) return;

        visualizarTriagem(botao.dataset.id);

    });


    /* ==========================================================
       12. PESQUISA
    ========================================================== */

    pesquisa.addEventListener("input", renderizarTriagens);


    /* ==========================================================
       13. FILTRO
    ========================================================== */

    filtroClassificacao.addEventListener("change", renderizarTriagens);


    /* ==========================================================
       14. SINCRONIZAÇÃO ENTRE PÁGINAS
    ========================================================== */

    window.addEventListener("storage", function (event) {

        if (event.key === "encaminhamentos" || event.key === null) {

            renderizarTriagens();

        }

    });


    /* ==========================================================
       15. INICIALIZAÇÃO
    ========================================================== */

    renderizarTriagens();

    console.log("Página Todas as Triagens iniciada.");

    console.log("Triagens cadastradas:", obterTriagens());

});
