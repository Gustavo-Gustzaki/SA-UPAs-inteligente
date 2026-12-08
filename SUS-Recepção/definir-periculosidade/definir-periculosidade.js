
document.addEventListener("DOMContentLoaded", function () {

    /* ==========================================================
       01. CONFIGURAÇÕES
    ========================================================== */

    const CHAVE_CLIENTES = "clientes";
    const CHAVE_MEDICOS = "medicos";
    const CHAVE_ENCAMINHAMENTOS = "encaminhamentos";

    let clientes = [];
    let medicos = [];
    let encaminhamentos = [];

    let pacienteSelecionado = null;


    /* ==========================================================
       02. ELEMENTOS HTML
    ========================================================== */

    const formulario = document.getElementById("formulario-triagem");

    const buscarPaciente = document.getElementById("buscar-paciente");
    const botaoPesquisar = document.getElementById("botao-pesquisar");
    const mensagemPesquisa = document.getElementById("mensagem-pesquisa");

    const nomePaciente = document.getElementById("nome-paciente");
    const cpfPaciente = document.getElementById("cpf-paciente");
    const idadePaciente = document.getElementById("idade-paciente");
    const statusPaciente = document.getElementById("status-paciente");

    const tipoConsulta = document.getElementById("tipo-consulta");
    const motivoInfantil = document.getElementById("motivo-infantil");
    const campoMotivoInfantil = document.getElementById("campo-motivo-infantil");

    const prioridade = document.getElementById("prioridade");
    const resultadoPrioridade = document.getElementById("resultado-prioridade");

    const upa = document.getElementById("upa-encaminhamento");
    const especialidade = document.getElementById("especialidade");
    const medico = document.getElementById("medico");

    const observacoes = document.getElementById("observacoes");

    const mensagemFormulario = document.getElementById("mensagem-formulario");
    const listaEncaminhamentos = document.getElementById("lista-encaminhamentos");

    const botaoLimpar = document.getElementById("botao-limpar");


    /* ==========================================================
       03. VERIFICAR ELEMENTOS
    ========================================================== */

    if (
        !formulario ||
        !buscarPaciente ||
        !botaoPesquisar ||
        !mensagemPesquisa ||
        !nomePaciente ||
        !cpfPaciente ||
        !idadePaciente ||
        !statusPaciente ||
        !tipoConsulta ||
        !motivoInfantil ||
        !campoMotivoInfantil ||
        !prioridade ||
        !resultadoPrioridade ||
        !upa ||
        !especialidade ||
        !medico ||
        !observacoes ||
        !mensagemFormulario ||
        !listaEncaminhamentos ||
        !botaoLimpar
    ) {
        console.error("Um ou mais elementos HTML da triagem não foram encontrados.");
        return;
    }


    /* ==========================================================
       04. CARREGAR DADOS
    ========================================================== */

    function carregarDados(chave) {

        try {

            const dados = JSON.parse(
                localStorage.getItem(chave) || "[]"
            );

            return Array.isArray(dados) ? dados : [];

        } catch (erro) {

            console.error("Erro ao carregar " + chave, erro);

            return [];

        }

    }


    /* ==========================================================
       05. SALVAR DADOS
    ========================================================== */

    function salvarDados(chave, dados) {

        try {

            localStorage.setItem(
                chave,
                JSON.stringify(dados)
            );

            return true;

        } catch (erro) {

            console.error("Erro ao salvar " + chave, erro);

            alert("Não foi possível salvar os dados.");

            return false;

        }

    }


    /* ==========================================================
       06. ATUALIZAR DADOS
    ========================================================== */

    function atualizarDados() {

        clientes = carregarDados(CHAVE_CLIENTES);
        medicos = carregarDados(CHAVE_MEDICOS);
        encaminhamentos = carregarDados(CHAVE_ENCAMINHAMENTOS);

    }


    /* ==========================================================
       07. FUNÇÕES AUXILIARES
    ========================================================== */

    function normalizar(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }


    function limparCPF(cpf) {

        return String(cpf || "").replace(/\D/g, "");

    }


    function normalizarUnidade(valor) {

        const unidade = normalizar(valor)
            .replace(/[^a-z0-9]/g, "");

        if (unidade.includes("norte")) return "norte";
        if (unidade.includes("leste")) return "leste";
        if (unidade.includes("sul")) return "sul";

        return unidade;

    }


    function nomeCompleto(cliente) {

        return (
            String(cliente.nome || "") + " " +
            String(cliente.sobrenome || "")
        ).trim();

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


    function nomeUPA(valor) {

        const unidades = {
            norte: "UPA Norte",
            leste: "UPA Leste",
            sul: "UPA Sul"
        };

        return unidades[normalizarUnidade(valor)] || valor;

    }


    function exibirMensagem(elemento, mensagem, tipo) {

        elemento.textContent = mensagem;
        elemento.className = tipo;

    }


    /* ==========================================================
       08. PESQUISAR PACIENTE
    ========================================================== */

    function pesquisarPaciente() {

        atualizarDados();

        const pesquisa = buscarPaciente.value.trim();

        if (!pesquisa) {

            pacienteSelecionado = null;

            nomePaciente.value = "";
            cpfPaciente.value = "";
            idadePaciente.value = "";
            statusPaciente.value = "";

            exibirMensagem(
                mensagemPesquisa,
                "Digite o nome ou CPF do paciente.",
                "erro"
            );

            return;

        }

        const pesquisaNormalizada = normalizar(pesquisa);
        const pesquisaCPF = limparCPF(pesquisa);

        const encontrado = clientes.find(function (cliente) {

            const nome = normalizar(nomeCompleto(cliente));
            const cpf = limparCPF(cliente.cpf);

            return (
                nome.includes(pesquisaNormalizada) ||
                (
                    pesquisaCPF.length >= 3 &&
                    cpf.includes(pesquisaCPF)
                )
            );

        });


        if (!encontrado) {

            pacienteSelecionado = null;

            nomePaciente.value = "";
            cpfPaciente.value = "";
            idadePaciente.value = "";
            statusPaciente.value = "";

            exibirMensagem(
                mensagemPesquisa,
                "Paciente não encontrado. Verifique o nome ou CPF.",
                "erro"
            );

            return;

        }


        pacienteSelecionado = encontrado;

        preencherPaciente(encontrado);

        exibirMensagem(
            mensagemPesquisa,
            "Paciente encontrado com sucesso!",
            "sucesso"
        );

    }


    /* ==========================================================
       09. PREENCHER DADOS DO PACIENTE
    ========================================================== */

    function preencherPaciente(cliente) {

        nomePaciente.value = nomeCompleto(cliente);
        cpfPaciente.value = cliente.cpf || "";

        idadePaciente.value =
            cliente.idade !== undefined
                ? cliente.idade + " anos"
                : "Não informada";

        statusPaciente.value =
            cliente.situacao ||
            cliente.status ||
            "Cadastrado";

    }


    botaoPesquisar.addEventListener("click", pesquisarPaciente);

    buscarPaciente.addEventListener("keydown", function (evento) {

        if (evento.key === "Enter") {

            evento.preventDefault();
            pesquisarPaciente();

        }

    });


    /* ==========================================================
       10. CONSULTA PEDIÁTRICA
    ========================================================== */

    function controlarConsulta() {

        if (tipoConsulta.value === "Consulta pediátrica") {

            campoMotivoInfantil.style.display = "block";
            motivoInfantil.required = true;

        } else {

            campoMotivoInfantil.style.display = "none";
            motivoInfantil.required = false;
            motivoInfantil.value = "";

        }

    }

    tipoConsulta.addEventListener("change", controlarConsulta);

    controlarConsulta();


    /* ==========================================================
       11. CLASSIFICAÇÃO DE PRIORIDADE
    ========================================================== */

    const classificacoes = {

        "Baixa": {
            tempo: 120,
            descricao: "Prioridade baixa. Atendimento conforme disponibilidade."
        },

        "Moderada": {
            tempo: 60,
            descricao: "Prioridade moderada. Atendimento com acompanhamento."
        },

        "Alta": {
            tempo: 10,
            descricao: "Prioridade alta. Atendimento prioritário."
        },

        "Urgente": {
            tempo: 5,
            descricao: "Prioridade urgente. Atendimento prioritário imediato."
        }

    };


    function formatarTempo(minutos) {

        if (minutos >= 60) {

            const horas = Math.floor(minutos / 60);
            const restante = minutos % 60;

            if (restante === 0) {

                return horas + (horas === 1 ? " hora" : " horas");

            }

            return horas + "h " + restante + "min";

        }

        return minutos + " minutos";

    }


    function atualizarPrioridade() {

        const valor = prioridade.value;

        if (!classificacoes[valor]) {

            resultadoPrioridade.textContent =
                "Selecione uma classificação para continuar.";

            resultadoPrioridade.className = "";

            return;

        }

        const dados = classificacoes[valor];

        resultadoPrioridade.innerHTML = `

            <strong>
                Classificação: ${escaparHTML(valor)}
            </strong>

            <p>
                ${escaparHTML(dados.descricao)}
            </p>

            <p>
                Tempo de referência:
                ${formatarTempo(dados.tempo)}
            </p>

        `;

        resultadoPrioridade.className =
            "prioridade-" + normalizar(valor);

    }


    prioridade.addEventListener("change", atualizarPrioridade);


    /* ==========================================================
       12. CARREGAR MÉDICOS CADASTRADOS
    ========================================================== */

    function carregarMedicos() {

        atualizarDados();

        const especialidadeSelecionada = normalizar(
            especialidade.value
        );

        const upaSelecionada = normalizarUnidade(
            upa.value
        );

        medico.innerHTML = `
            <option value="">Selecione o médico</option>
        `;


        if (!especialidadeSelecionada || !upaSelecionada) {

            return;

        }


        const medicosFiltrados = medicos.filter(function (profissional) {

            const especialidadeMedico = normalizar(
                profissional.especialidade
            );

            const unidadeMedico = normalizarUnidade(
                profissional.unidade
            );

            return (
                especialidadeMedico === especialidadeSelecionada &&
                unidadeMedico === upaSelecionada
            );

        });


        if (medicosFiltrados.length === 0) {

            medico.innerHTML = `
                <option value="">
                    Nenhum médico encontrado nesta unidade e especialidade
                </option>
            `;

            return;

        }


        medicosFiltrados.forEach(function (profissional) {

            const opcao = document.createElement("option");

            opcao.value = String(profissional.id);

            opcao.textContent =
                profissional.nome +
                " - CRM: " +
                profissional.crm;

            medico.appendChild(opcao);

        });

    }


    especialidade.addEventListener("change", carregarMedicos);
    upa.addEventListener("change", carregarMedicos);


    /* ==========================================================
       13. LISTAR ENCAMINHAMENTOS
    ========================================================== */

    function listarEncaminhamentos() {

        atualizarDados();

        listaEncaminhamentos.innerHTML = "";

        if (encaminhamentos.length === 0) {

            listaEncaminhamentos.innerHTML = `
                <p>Nenhum paciente encaminhado.</p>
            `;

            return;

        }


        encaminhamentos.slice().reverse().forEach(function (registro) {

            const card = document.createElement("article");

            card.className = "card-encaminhamento";

            card.innerHTML = `

                <div class="informacoes-encaminhamento">

                    <h3>
                        ${escaparHTML(registro.nomePaciente)}
                    </h3>

                    <p>
                        <strong>CPF:</strong>
                        ${escaparHTML(registro.cpf)}
                    </p>

                    <p>
                        <strong>Idade:</strong>
                        ${escaparHTML(registro.idade)}
                    </p>

                    <p>
                        <strong>Consulta:</strong>
                        ${escaparHTML(registro.tipoConsulta)}
                    </p>

                    ${registro.motivoInfantil ? `
                        <p>
                            <strong>Motivo:</strong>
                            ${escaparHTML(registro.motivoInfantil)}
                        </p>
                    ` : ""}

                    <p>
                        <strong>Prioridade:</strong>
                        ${escaparHTML(registro.prioridade)}
                    </p>

                    <p>
                        <strong>Tempo de referência:</strong>
                        ${escaparHTML(registro.tempoEstimado)}
                    </p>

                    <p>
                        <strong>UPA:</strong>
                        ${escaparHTML(registro.upa)}
                    </p>

                    <p>
                        <strong>Especialidade:</strong>
                        ${escaparHTML(registro.especialidade)}
                    </p>

                    <p>
                        <strong>Médico:</strong>
                        ${escaparHTML(registro.nomeMedico)}
                    </p>

                    <p>
                        <strong>Observações:</strong>
                        ${escaparHTML(registro.observacoes || "Nenhuma")}
                    </p>

                    <p>
                        <strong>Data:</strong>
                        ${escaparHTML(registro.data)}
                    </p>

                </div>

            `;

            listaEncaminhamentos.appendChild(card);

        });

    }


    /* ==========================================================
       14. ENCAMINHAR PACIENTE
    ========================================================== */

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        atualizarDados();

        mensagemFormulario.textContent = "";


        if (!pacienteSelecionado) {

            exibirMensagem(
                mensagemFormulario,
                "Pesquise um paciente antes de encaminhar.",
                "erro"
            );

            return;

        }


        const indiceCliente = clientes.findIndex(function (cliente) {

            return String(cliente.id) === String(pacienteSelecionado.id);

        });


        if (indiceCliente === -1) {

            pacienteSelecionado = null;

            exibirMensagem(
                mensagemFormulario,
                "Paciente não encontrado no cadastro atualizado.",
                "erro"
            );

            return;

        }


        if (!tipoConsulta.value) {

            exibirMensagem(
                mensagemFormulario,
                "Selecione o tipo de consulta.",
                "erro"
            );

            return;

        }


        if (!classificacoes[prioridade.value]) {

            exibirMensagem(
                mensagemFormulario,
                "Selecione a classificação da triagem.",
                "erro"
            );

            return;

        }


        if (!upa.value) {

            exibirMensagem(
                mensagemFormulario,
                "Selecione a UPA de atendimento.",
                "erro"
            );

            return;

        }


        if (!especialidade.value) {

            exibirMensagem(
                mensagemFormulario,
                "Selecione a especialidade médica.",
                "erro"
            );

            return;

        }


        /* Busca novamente o médico nos dados atualizados */

        const medicoSelecionado = medicos.find(function (profissional) {

            return String(profissional.id) === String(medico.value);

        });


        if (!medicoSelecionado) {

            exibirMensagem(
                mensagemFormulario,
                "Selecione um médico disponível. Verifique a UPA e a especialidade.",
                "erro"
            );

            carregarMedicos();

            return;

        }


        if (
            tipoConsulta.value === "Consulta pediátrica" &&
            !motivoInfantil.value
        ) {

            exibirMensagem(
                mensagemFormulario,
                "Informe o motivo da consulta pediátrica.",
                "erro"
            );

            return;

        }


        const dadosPrioridade = classificacoes[prioridade.value];

        const dataAtual = new Date();
        const dataFormatada = dataAtual.toLocaleString("pt-BR");


        const novoEncaminhamento = {

            id: String(Date.now()) + Math.random().toString(16).slice(2),

            clienteId: pacienteSelecionado.id,

            nomePaciente: nomeCompleto(pacienteSelecionado),

            cpf: pacienteSelecionado.cpf,

            idade: pacienteSelecionado.idade,

            telefone: pacienteSelecionado.telefone,

            tipoConsulta: tipoConsulta.value,

            motivoInfantil:
                tipoConsulta.value === "Consulta pediátrica"
                    ? motivoInfantil.value
                    : "",

            prioridade: prioridade.value,

            tempoEstimado: formatarTempo(dadosPrioridade.tempo),

            tempoMinutos: dadosPrioridade.tempo,

            upa: nomeUPA(upa.value),

            upaCodigo: upa.value,

            especialidade: especialidade.value,

            medicoId: medicoSelecionado.id,

            nomeMedico: medicoSelecionado.nome,

            crm: medicoSelecionado.crm,

            observacoes: observacoes.value.trim(),

            data: dataFormatada

        };


        /* ======================================================
           15. ATUALIZAR CADASTRO DO CLIENTE
        ====================================================== */

        clientes[indiceCliente].periculosidade = prioridade.value;

        clientes[indiceCliente].observacaoPericulosidade =
            observacoes.value.trim();

        clientes[indiceCliente].upaEncaminhamento =
            nomeUPA(upa.value);

        clientes[indiceCliente].medicoResponsavel =
            medicoSelecionado.nome;

        clientes[indiceCliente].especialidadeEncaminhamento =
            especialidade.value;

        clientes[indiceCliente].ultimaTriagem = dataFormatada;


        if (!salvarDados(CHAVE_CLIENTES, clientes)) {

            return;

        }


        /* ======================================================
           16. SALVAR ENCAMINHAMENTO
        ====================================================== */

        encaminhamentos.push(novoEncaminhamento);

        if (!salvarDados(CHAVE_ENCAMINHAMENTOS, encaminhamentos)) {

            encaminhamentos.pop();

            return;

        }


        /* ======================================================
           17. ATUALIZAR TELA
        ====================================================== */

        listarEncaminhamentos();

        exibirMensagem(
            mensagemFormulario,
            "Paciente encaminhado com sucesso!",
            "sucesso"
        );


        alert(
            "Encaminhamento realizado com sucesso!\n\n" +
            "Paciente: " + novoEncaminhamento.nomePaciente + "\n" +
            "Prioridade: " + novoEncaminhamento.prioridade + "\n" +
            "UPA: " + novoEncaminhamento.upa + "\n" +
            "Médico: " + novoEncaminhamento.nomeMedico
        );


        formulario.reset();

        pacienteSelecionado = null;

        nomePaciente.value = "";
        cpfPaciente.value = "";
        idadePaciente.value = "";
        statusPaciente.value = "";

        mensagemPesquisa.textContent = "";

        controlarConsulta();
        atualizarPrioridade();
        carregarMedicos();

    });


    /* ==========================================================
       18. LIMPAR FORMULÁRIO
    ========================================================== */

    botaoLimpar.addEventListener("click", function () {

        pacienteSelecionado = null;

        mensagemPesquisa.textContent = "";
        mensagemFormulario.textContent = "";

        nomePaciente.value = "";
        cpfPaciente.value = "";
        idadePaciente.value = "";
        statusPaciente.value = "";

        controlarConsulta();
        atualizarPrioridade();
        carregarMedicos();

    });


    /* ==========================================================
       19. SINCRONIZAÇÃO ENTRE PÁGINAS
    ========================================================== */

    window.addEventListener("storage", function (evento) {

        if (evento.key === CHAVE_CLIENTES) {

            atualizarDados();

            if (pacienteSelecionado) {

                const atualizado = clientes.find(function (cliente) {

                    return String(cliente.id) ===
                        String(pacienteSelecionado.id);

                });

                if (atualizado) {

                    pacienteSelecionado = atualizado;
                    preencherPaciente(atualizado);

                } else {

                    pacienteSelecionado = null;

                    nomePaciente.value = "";
                    cpfPaciente.value = "";
                    idadePaciente.value = "";
                    statusPaciente.value = "";

                    mensagemPesquisa.textContent =
                        "O paciente não está mais cadastrado.";

                }

            }

        }


        if (evento.key === CHAVE_MEDICOS) {

            carregarMedicos();

        }


        if (evento.key === CHAVE_ENCAMINHAMENTOS) {

            listarEncaminhamentos();

        }

    });


    /* ==========================================================
       20. INICIALIZAÇÃO
    ========================================================== */

    atualizarDados();

    listarEncaminhamentos();

    atualizarPrioridade();

    controlarConsulta();

    carregarMedicos();

    console.log("Sistema de triagem iniciado.");
    console.log("Clientes:", clientes);
    console.log("Médicos:", medicos);
    console.log("Encaminhamentos:", encaminhamentos);

});
