
document.addEventListener("DOMContentLoaded", function () {

    /* ==========================================================
       ELEMENTOS DO FORMULÁRIO
    ========================================================== */

    const formulario = document.getElementById("formulario-cliente");

    const nome = document.getElementById("nome");
    const sobrenome = document.getElementById("sobrenome");
    const idade = document.getElementById("idade");
    const cpf = document.getElementById("cpf");
    const telefone = document.getElementById("telefone");

    const cep = document.getElementById("cep");
    const rua = document.getElementById("rua");
    const numero = document.getElementById("numero");
    const bairro = document.getElementById("bairro");
    const cidade = document.getElementById("cidade");

    const observacoes = document.getElementById("observacoes");


    /* ==========================================================
       CARREGAR CLIENTES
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
       SALVAR CLIENTES
    ========================================================== */

    function salvarClientes(clientes) {

        localStorage.setItem(
            "clientes",
            JSON.stringify(clientes)
        );

    }


    /* ==========================================================
       MÁSCARA DO CPF
    ========================================================== */

    cpf.addEventListener("input", function () {

        let valor = this.value.replace(/\D/g, "");

        valor = valor.substring(0, 11);

        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

        this.value = valor;

    });


    /* ==========================================================
       MÁSCARA DO TELEFONE
    ========================================================== */

    telefone.addEventListener("input", function () {

        let valor = this.value.replace(/\D/g, "");

        valor = valor.substring(0, 11);

        if (valor.length <= 10) {

            valor = valor.replace(/(\d{2})(\d)/, "($1) $2");
            valor = valor.replace(/(\d{4})(\d)/, "$1-$2");

        } else {

            valor = valor.replace(/(\d{2})(\d)/, "($1) $2");
            valor = valor.replace(/(\d{5})(\d)/, "$1-$2");

        }

        this.value = valor;

    });


    /* ==========================================================
       MÁSCARA DO CEP
    ========================================================== */

    cep.addEventListener("input", function () {

        let valor = this.value.replace(/\D/g, "");

        valor = valor.substring(0, 8);

        valor = valor.replace(/(\d{5})(\d)/, "$1-$2");

        this.value = valor;

    });


    /* ==========================================================
       CADASTRAR CLIENTE
    ========================================================== */

    formulario.addEventListener("submit", function (event) {

        event.preventDefault();


        /* ======================================================
           VALIDAR CAMPOS OBRIGATÓRIOS
        ====================================================== */

        if (
            !nome.value.trim() ||
            !sobrenome.value.trim() ||
            !idade.value.trim() ||
            !cpf.value.trim()
        ) {

            alert("Preencha todos os campos obrigatórios.");

            return;

        }


        /* ======================================================
           VALIDAR IDADE
        ====================================================== */

        const idadeValor = Number(idade.value);

        if (
            !Number.isInteger(idadeValor) ||
            idadeValor < 0 ||
            idadeValor > 130
        ) {

            alert("Digite uma idade válida.");

            idade.focus();

            return;

        }


        /* ======================================================
           VALIDAR CPF
        ====================================================== */

        const cpfLimpo = cpf.value.replace(/\D/g, "");

        if (cpfLimpo.length !== 11) {

            alert("O CPF precisa ter 11 números.");

            cpf.focus();

            return;

        }


        /* ======================================================
           VERIFICAR CPF DUPLICADO
        ====================================================== */

        const clientes = obterClientes();

        const cpfExiste = clientes.some(function (cliente) {

            return String(cliente.cpf).replace(/\D/g, "") === cpfLimpo;

        });

        if (cpfExiste) {

            alert("Já existe um cliente cadastrado com esse CPF.");

            cpf.focus();

            return;

        }


        /* ======================================================
           CRIAR OBJETO DO CLIENTE
        ====================================================== */

        const novoCliente = {

            id: Date.now(),

            nome: nome.value.trim(),

            sobrenome: sobrenome.value.trim(),

            idade: idadeValor,

            cpf: cpf.value.trim(),

            telefone: telefone.value.trim(),

            cep: cep.value.trim(),

            rua: rua.value.trim(),

            numero: numero.value.trim(),

            bairro: bairro.value.trim(),

            cidade: cidade.value.trim(),

            observacoes: observacoes.value.trim(),


            /* ==================================================
               INFORMAÇÕES DE PERICULOSIDADE
            ================================================== */

            periculosidade: "Não definida",

            observacaoPericulosidade: "",

            criadoEm: new Date().toLocaleString("pt-BR")

        };


        /* ======================================================
           ADICIONAR CLIENTE À LISTA
        ====================================================== */

        clientes.push(novoCliente);


        /* ======================================================
           SALVAR CLIENTES NO LOCALSTORAGE
        ====================================================== */

        try {

            salvarClientes(clientes);

            alert("Cliente cadastrado com sucesso!");

            console.log("Cliente cadastrado:", novoCliente);

            console.log("Todos os clientes:", obterClientes());

            formulario.reset();

        } catch (erro) {

            console.error("Erro ao salvar cliente:", erro);

            alert("Não foi possível salvar o cadastro.");

        }

    });


    /* ==========================================================
       LIMPAR FORMULÁRIO
    ========================================================== */

    formulario.addEventListener("reset", function () {

        console.log("Formulário limpo.");

    });


    /* ==========================================================
       ATUALIZAR DADOS ENTRE AS PÁGINAS
    ========================================================== */

    window.addEventListener("storage", function (event) {

        if (event.key === "clientes") {

            console.log("Lista de clientes atualizada.");

        }

    });


    /* ==========================================================
       INICIALIZAÇÃO
    ========================================================== */

    console.log("Sistema de cadastro de clientes iniciado.");

    console.log("Clientes cadastrados:", obterClientes());


});
