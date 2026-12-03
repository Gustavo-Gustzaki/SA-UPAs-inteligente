// O endereço do script serve de referência, mesmo nas páginas em subpastas.
const paginaLogin = new URL("login.html", document.currentScript.src);
const paginaInicial = new URL("index.html", paginaLogin);
const chaveSessao = "upas-logado";
const contaDemonstracao = {
    usuario: "demo",
    nome: "Usuário de demonstração",
    cpf: null,
};

if (document.currentScript.hasAttribute("data-pagina-login")) {
    document.addEventListener("DOMContentLoaded", function () {
        const formulario = document.querySelector("#formulario-login");
        const mensagem = document.querySelector("#erro-login");

        formulario.addEventListener("submit", function (evento) {
            evento.preventDefault();

            // Conta de demonstração. Use apenas dados fictícios.
            if (formulario.usuario.value.trim() !== contaDemonstracao.usuario || formulario.senha.value !== "upa123") {
                mensagem.textContent = "Usuário ou senha incorretos.";
                return;
            }

            sessionStorage.setItem(chaveSessao, "sim");
            window.location.replace(paginaInicial.href);
        });
    });
} else {
    function verificarSessao() {
        if (sessionStorage.getItem(chaveSessao) !== "sim") {
            document.documentElement.style.display = "none";
            window.location.replace(paginaLogin.href);
        }
    }

    verificarSessao();
    // Confere a sessão novamente ao voltar pelo histórico do navegador.
    window.addEventListener("pageshow", verificarSessao);

    document.addEventListener("DOMContentLoaded", function () {
        if (sessionStorage.getItem(chaveSessao) === "sim") {
            for (const campo of document.querySelectorAll("[data-campo-perfil]")) {
                campo.textContent = contaDemonstracao[campo.dataset.campoPerfil] ?? "Não cadastrado";
            }
        }

        const botaoSair = document.querySelector("[data-sair]");

        botaoSair.addEventListener("click", function () {
            sessionStorage.removeItem(chaveSessao);
            window.location.replace(paginaLogin.href);
        });
    });
}
