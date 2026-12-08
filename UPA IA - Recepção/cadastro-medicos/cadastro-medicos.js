document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formulario-medico");

    const nome = document.getElementById("nome");
    const crm = document.getElementById("crm");
    const telefone = document.getElementById("telefone");
    const email = document.getElementById("email");
    const especialidade = document.getElementById("especialidade");
    const unidade = document.getElementById("unidade");
    const cidade = document.getElementById("cidade");
    const observacoes = document.getElementById("observacoes");

    const listaMedicos = document.getElementById("lista-medicos");
    const contadorMedicos = document.getElementById("contador-medicos");

    const CHAVE_MEDICOS = "medicos";


    // ==========================================================
    // CARREGAR MÉDICOS
    // ==========================================================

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


    // ==========================================================
    // SALVAR MÉDICOS
    // ==========================================================

    function salvarMedicos(medicos) {

        try {

            localStorage.setItem(
                CHAVE_MEDICOS,
                JSON.stringify(medicos)
            );

            return true;

        } catch (erro) {

            console.error("Erro ao salvar médicos:", erro);

            alert("Não foi possível salvar os médicos.");

            return false;

        }

    }


    // ==========================================================
    // NORMALIZAR CRM
    // ==========================================================

    function normalizarCRM(valor) {

        return String(valor || "")
            .trim()
            .toUpperCase()
            .replace(/\s+/g, "");

    }


    // ==========================================================
    // MÁSCARA DE TELEFONE
    // ==========================================================

    telefone.addEventListener("input", function () {

        let valor = telefone.value.replace(/\D/g, "");

        valor = valor.substring(0, 11);

        if (valor.length <= 10) {

            valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");
            valor = valor.replace(/(\d{4})(\d)/, "$1-$2");

        } else {

            valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");
            valor = valor.replace(/(\d{5})(\d)/, "$1-$2");

        }

        telefone.value = valor;

    });


    // ==========================================================
    // EXIBIR MÉDICOS CADASTRADOS
    // ==========================================================

    function exibirMedicos() {

        const medicos = obterMedicos();

        listaMedicos.replaceChildren();

        contadorMedicos.textContent =
            medicos.length +
            (medicos.length === 1
                ? " médico cadastrado"
                : " médicos cadastrados");


        if (medicos.length === 0) {

            const mensagem = document.createElement("p");

            mensagem.textContent = "Nenhum médico cadastrado.";

            listaMedicos.appendChild(mensagem);

            return;

        }


        medicos.forEach(function (medico) {

            const card = document.createElement("div");
            card.className = "item-medico";

            const informacoes = document.createElement("div");
            informacoes.className = "informacoes-medico";

            const titulo = document.createElement("h3");
            titulo.textContent = medico.nome;

            const crmTexto = document.createElement("p");
            crmTexto.textContent = "CRM: " + medico.crm;

            const especialidadeTexto = document.createElement("p");
            especialidadeTexto.textContent =
                "Especialidade: " + medico.especialidade;

            const unidadeTexto = document.createElement("p");
            unidadeTexto.textContent =
                "Unidade: " + medico.unidade;

            const cidadeTexto = document.createElement("p");
            cidadeTexto.textContent =
                "Cidade: " + medico.cidade;

            const telefoneTexto = document.createElement("p");
            telefoneTexto.textContent =
                "Telefone: " + medico.telefone;

            const emailTexto = document.createElement("p");
            emailTexto.textContent =
                "E-mail: " + medico.email;


            informacoes.appendChild(titulo);
            informacoes.appendChild(crmTexto);
            informacoes.appendChild(especialidadeTexto);
            informacoes.appendChild(unidadeTexto);
            informacoes.appendChild(cidadeTexto);
            informacoes.appendChild(telefoneTexto);
            informacoes.appendChild(emailTexto);


            const botaoExcluir = document.createElement("button");

            botaoExcluir.type = "button";
            botaoExcluir.textContent = "Excluir";
            botaoExcluir.className = "btn-excluir-medico";

            botaoExcluir.addEventListener("click", function () {

                excluirMedico(medico.id);

            });


            card.appendChild(informacoes);
            card.appendChild(botaoExcluir);

            listaMedicos.appendChild(card);

        });

    }


    // ==========================================================
    // CADASTRAR MÉDICO
    // ==========================================================

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const medicos = obterMedicos();

        const nomeDigitado = nome.value.trim();
        const crmDigitado = normalizarCRM(crm.value);


        if (!nomeDigitado || !crmDigitado) {

            alert("Preencha o nome e o CRM do médico.");

            return;

        }


        // VERIFICAR CRM DUPLICADO

        const crmExiste = medicos.some(function (medico) {

            return normalizarCRM(medico.crm) === crmDigitado;

        });


        if (crmExiste) {

            alert("Já existe um médico cadastrado com esse CRM.");

            crm.focus();

            return;

        }


        const novoMedico = {

            id: String(Date.now()) + Math.random().toString(16).slice(2),

            nome: nomeDigitado,

            crm: crmDigitado,

            telefone: telefone.value.trim(),

            email: email.value.trim(),

            especialidade: especialidade.value,

            unidade: unidade.value.trim(),

            cidade: cidade.value.trim(),

            observacoes: observacoes.value.trim(),

            criadoEm: new Date().toLocaleString("pt-BR")

        };


        medicos.push(novoMedico);


        if (!salvarMedicos(medicos)) {

            return;

        }


        exibirMedicos();

        formulario.reset();

        alert("Médico cadastrado com sucesso!");

    });


    // ==========================================================
    // EXCLUIR MÉDICO
    // ==========================================================

    function excluirMedico(id) {

        const confirmar = confirm(
            "Deseja realmente excluir este médico?"
        );

        if (!confirmar) {

            return;

        }


        const medicos = obterMedicos();

        const medicosAtualizados = medicos.filter(function (medico) {

            return String(medico.id) !== String(id);

        });


        if (!salvarMedicos(medicosAtualizados)) {

            return;

        }


        exibirMedicos();

        alert("Médico excluído com sucesso!");

    }


    // ==========================================================
    // ATUALIZAR LISTA SE OUTRA ABA ALTERAR OS MÉDICOS
    // ==========================================================

    window.addEventListener("storage", function (evento) {

        if (evento.key === CHAVE_MEDICOS) {

            exibirMedicos();

        }

    });


    // ==========================================================
    // INICIALIZAÇÃO
    // ==========================================================

    exibirMedicos();

});