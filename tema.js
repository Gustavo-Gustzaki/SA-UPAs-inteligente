(() => {
    const chaveTema = "upas-tema";
    const pagina = document.documentElement;

    function aplicarTema(tema) {
        pagina.dataset.tema = tema === "escuro" ? "escuro" : "claro";

        const botao = document.querySelector("#alternar-tema");
        if (botao) {
            botao.setAttribute("aria-pressed", String(pagina.dataset.tema === "escuro"));
        }
    }

    function carregarTema() {
        try {
            aplicarTema(localStorage.getItem(chaveTema));
        } catch {
            // Mantém o tema atual se o navegador bloquear o armazenamento.
        }
    }

    carregarTema();
    window.addEventListener("pageshow", carregarTema);

    document.addEventListener("DOMContentLoaded", () => {
        const botao = document.querySelector("#alternar-tema");
        if (!botao) return;

        aplicarTema(pagina.dataset.tema);
        botao.disabled = false;

        botao.addEventListener("click", () => {
            const tema = pagina.dataset.tema === "escuro" ? "claro" : "escuro";
            aplicarTema(tema);

            try {
                localStorage.setItem(chaveTema, tema);
            } catch {
                // A troca ainda funciona enquanto a página estiver aberta.
            }
        });
    });
})();
