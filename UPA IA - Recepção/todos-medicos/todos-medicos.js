
document.addEventListener("DOMContentLoaded", function () {

    /* ==========================================================
       ELEMENTOS
    ========================================================== */

    const listaMedicos = document.getElementById("lista-medicos");

    const pesquisa = document.getElementById("pesquisa-medico");

    const filtroEspecialidade = document.getElementById("filtro-especialidade");

    const totalMedicos = document.getElementById("total-medicos");

    const totalEspecialidades = document.getElementById("total-especialidades");

    const totalUnidades = document.getElementById("total-unidades");

    const mensagemVazia = document.getElementById("mensagem-vazia");

    const quantidadeExibida = document.getElementById("quantidade-exibida");

    const modal = document.getElementById("modal-medico");

    const dadosMedico = document.getElementById("dados-medico");

    const fecharModal = document.getElementById("fechar-modal");

    const botaoFechar = document.getElementById("botao-fechar");

    const botaoExcluirModal = document.getElementById("botao-excluir-modal");

    let medicoSelecionado = null;

    const CHAVE_MEDICOS = "medicos";


    /* ==========================================================
       OBTER MÉDICOS
    ========================================================== */

    function obterMedicos() {

        try {

            const dados = JSON.parse(
                localStorage.getItem(CHAVE_MEDICOS) || "[]"
            );

            return Array.isArray(dados) ? dados : [];

        } catch (erro) {

            console.error("Erro ao carregar médicos:", erro);

            return [];

        }

    }


    /* ==========================================================
       SALVAR MÉDICOS
    ========================================================== */

    function salvarMedicos(medicos) {

        try {

            localStorage.setItem(
                CHAVE_MEDICOS,
                JSON.stringify(medicos)
            );

            return true;

        } catch (erro) {

            console.error("Erro ao salvar médicos:", erro);

            alert("Não foi possível atualizar os médicos.");

            return false;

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
       CRIAR CÉLULA
    ========================================================== */

    function criarCelula(texto) {

        const td = document.createElement("td");

        td.textContent = texto || "Não informado";

        return td;

    }


    /* ==========================================================
       ATUALIZAR INDICADORES
    ========================================================== */

    function atualizarIndicadores(medicos) {

        totalMedicos.textContent = medicos.length;


        const especialidades = new Set();

        const unidades = new Set();


        medicos.forEach(function (medico) {

            if (medico.especialidade && medico.especialidade.trim()) {

                especialidades.add(
                    normalizarTexto(medico.especialidade)
                );

            }

            if (medico.unidade && medico.unidade.trim()) {

                unidades.add(
                    normalizarTexto(medico.unidade)
                );

            }

        });


        totalEspecialidades.textContent = especialidades.size;

        totalUnidades.textContent = unidades.size;

    }


    /* ==========================================================
       ATUALIZAR FILTRO DE ESPECIALIDADES
    ========================================================== */

    function atualizarFiltro(medicos) {

        const valorAtual = filtroEspecialidade.value;

        const especialidades = [...new Set(

            medicos

                .map(function (medico) {

                    return String(medico.especialidade || "").trim();

                })

                .filter(Boolean)

        )].sort(function (a, b) {

            return a.localeCompare(b, "pt-BR");

        });


        filtroEspecialidade.replaceChildren();


        const opcaoPadrao = document.createElement("option");

        opcaoPadrao.value = "";

        opcaoPadrao.textContent = "Todas as especialidades";

        filtroEspecialidade.appendChild(opcaoPadrao);


        especialidades.forEach(function (especialidade) {

            const opcao = document.createElement("option");

            opcao.value = normalizarTexto(especialidade);

            opcao.textContent = especialidade;

            filtroEspecialidade.appendChild(opcao);

        });


        const valorExiste = especialidades.some(function (especialidade) {

            return normalizarTexto(especialidade) === valorAtual;

        });


        filtroEspecialidade.value = valorExiste ? valorAtual : "";

    }


    /* ==========================================================
       CRIAR LINHA DO MÉDICO
    ========================================================== */

    function criarLinha(medico) {

        const tr = document.createElement("tr");


        /* NOME */

        const tdNome = document.createElement("td");

        const containerNome = document.createElement("div");

        containerNome.classList.add("nome-medico");


        const avatar = document.createElement("div");

        avatar.classList.add("avatar-medico");

        avatar.textContent = String(medico.nome || "M")
            .trim()
            .charAt(0)
            .toUpperCase();


        const nome = document.createElement("strong");

        nome.textContent = medico.nome || "Sem nome";


        containerNome.appendChild(avatar);

        containerNome.appendChild(nome);

        tdNome.appendChild(containerNome);


        /* CRM */

        const tdCRM = criarCelula(medico.crm);


        /* ESPECIALIDADE */

        const tdEspecialidade = document.createElement("td");

        const especialidade = document.createElement("span");

        especialidade.classList.add("especialidade-tag");

        especialidade.textContent = medico.especialidade || "Não informada";

        tdEspecialidade.appendChild(especialidade);


        /* UNIDADE */

        const tdUnidade = criarCelula(medico.unidade);


        /* CIDADE */

        const tdCidade = criarCelula(medico.cidade);


        /* AÇÕES */

        const tdAcoes = document.createElement("td");

        const containerAcoes = document.createElement("div");

        containerAcoes.classList.add("acoes-medico");


        const botaoVisualizar = document.createElement("button");

        botaoVisualizar.type = "button";

        botaoVisualizar.classList.add("botao-visualizar");

        botaoVisualizar.textContent = "Visualizar";

        botaoVisualizar.dataset.id = String(medico.id);


        const botaoExcluir = document.createElement("button");

        botaoExcluir.type = "button";

        botaoExcluir.classList.add("botao-excluir");

        botaoExcluir.textContent = "Excluir";

        botaoExcluir.dataset.id = String(medico.id);


        containerAcoes.appendChild(botaoVisualizar);

        containerAcoes.appendChild(botaoExcluir);

        tdAcoes.appendChild(containerAcoes);


        /* ADICIONAR À LINHA */

        tr.appendChild(tdNome);

        tr.appendChild(tdCRM);

        tr.appendChild(tdEspecialidade);

        tr.appendChild(tdUnidade);

        tr.appendChild(tdCidade);

        tr.appendChild(tdAcoes);


        return tr;

    }


    /* ==========================================================
       RENDERIZAR MÉDICOS
    ========================================================== */

    function renderizarMedicos() {

        const medicos = obterMedicos();

        const termo = normalizarTexto(pesquisa.value);

        const especialidadeSelecionada =
            filtroEspecialidade.value;


        /* INDICADORES */

        atualizarIndicadores(medicos);


        /* FILTRO */

        const medicosFiltrados = medicos.filter(function (medico) {

            const nome = normalizarTexto(medico.nome);

            const crm = normalizarTexto(medico.crm);

            const especialidade = normalizarTexto(
                medico.especialidade
            );


            const correspondePesquisa =
                nome.includes(termo) ||
                crm.includes(termo);


            const correspondeEspecialidade =
                !especialidadeSelecionada ||
                especialidade === especialidadeSelecionada;


            return correspondePesquisa && correspondeEspecialidade;

        });


        /* LIMPAR TABELA */

        listaMedicos.replaceChildren();


        /* MENSAGEM VAZIA */

        if (medicosFiltrados.length === 0) {

            mensagemVazia.classList.add("visivel");

        } else {

            mensagemVazia.classList.remove("visivel");

        }


        /* ADICIONAR MÉDICOS */

        medicosFiltrados.forEach(function (medico) {

            listaMedicos.appendChild(
                criarLinha(medico)
            );

        });


        /* QUANTIDADE */

        quantidadeExibida.textContent =
            `Exibindo ${medicosFiltrados.length} de ${medicos.length} médicos`;

    }


    /* ==========================================================
       VISUALIZAR MÉDICO
    ========================================================== */

    function visualizarMedico(id) {

        const medicos = obterMedicos();

        const medico = medicos.find(function (item) {

            return String(item.id) === String(id);

        });


        if (!medico) {

            alert("Médico não encontrado.");

            return;

        }


        medicoSelecionado = medico.id;


        /* CAMPOS DO MODAL */

        const campos = [

            {
                titulo: "Nome completo",
                valor: medico.nome
            },

            {
                titulo: "CRM",
                valor: medico.crm
            },

            {
                titulo: "Especialidade",
                valor: medico.especialidade
            },

            {
                titulo: "Telefone",
                valor: medico.telefone
            },

            {
                titulo: "E-mail",
                valor: medico.email,
                completo: true
            },

            {
                titulo: "Unidade de atendimento",
                valor: medico.unidade
            },

            {
                titulo: "Cidade",
                valor: medico.cidade
            },

            {
                titulo: "Data do cadastro",
                valor: medico.criadoEm,
                completo: true
            },

            {
                titulo: "Observações",
                valor: medico.observacoes,
                completo: true
            }

        ];


        /* LIMPAR MODAL */

        dadosMedico.replaceChildren();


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

            dadosMedico.appendChild(item);

        });


        /* ABRIR MODAL */

        modal.classList.add("aberto");

    }


    /* ==========================================================
       FECHAR MODAL
    ========================================================== */

    function fecharJanela() {

        modal.classList.remove("aberto");

        medicoSelecionado = null;

    }


    fecharModal.addEventListener("click", fecharJanela);

    botaoFechar.addEventListener("click", fecharJanela);


    /* FECHAR CLICANDO FORA */

    modal.addEventListener("click", function (evento) {

        if (evento.target === modal) {

            fecharJanela();

        }

    });


    /* FECHAR COM ESC */

    document.addEventListener("keydown", function (evento) {

        if (evento.key === "Escape") {

            fecharJanela();

        }

    });


    /* ==========================================================
       EXCLUIR MÉDICO
    ========================================================== */

    function excluirMedico(id) {

        const medicos = obterMedicos();

        const medico = medicos.find(function (item) {

            return String(item.id) === String(id);

        });


        if (!medico) {

            alert("Médico não encontrado.");

            return;

        }


        const confirmar = confirm(
            `Deseja realmente excluir o médico ${medico.nome}?`
        );


        if (!confirmar) {

            return;

        }


        const medicosAtualizados = medicos.filter(function (item) {

            return String(item.id) !== String(id);

        });


        if (!salvarMedicos(medicosAtualizados)) {

            return;

        }


        fecharJanela();

        renderizarMedicos();

        atualizarFiltro(medicosAtualizados);


        alert("Médico excluído com sucesso!");

    }


    /* ==========================================================
       EXCLUIR PELO MODAL
    ========================================================== */

    botaoExcluirModal.addEventListener("click", function () {

        if (medicoSelecionado === null) {

            return;

        }

        excluirMedico(medicoSelecionado);

    });


    /* ==========================================================
       CLIQUES NA TABELA
    ========================================================== */

    listaMedicos.addEventListener("click", function (evento) {

        const botaoVisualizar = evento.target.closest(".botao-visualizar");

        const botaoExcluir = evento.target.closest(".botao-excluir");


        if (botaoVisualizar) {

            visualizarMedico(botaoVisualizar.dataset.id);

        }


        if (botaoExcluir) {

            excluirMedico(botaoExcluir.dataset.id);

        }

    });


    /* ==========================================================
       PESQUISA
    ========================================================== */

    pesquisa.addEventListener("input", function () {

        renderizarMedicos();

    });


    /* ==========================================================
       FILTRO DE ESPECIALIDADE
    ========================================================== */

    filtroEspecialidade.addEventListener("change", function () {

        renderizarMedicos();

    });


    /* ==========================================================
       ATUALIZAR QUANDO OUTRA ABA ALTERAR OS MÉDICOS
    ========================================================== */

    window.addEventListener("storage", function (evento) {

        if (evento.key === CHAVE_MEDICOS) {

            atualizarFiltro(obterMedicos());

            renderizarMedicos();

        }

    });


    /* ==========================================================
       INICIALIZAÇÃO
    ========================================================== */

    atualizarFiltro(obterMedicos());

    renderizarMedicos();


    console.log("Página de todos os médicos iniciada.");

    console.log("Médicos cadastrados:", obterMedicos());

});
