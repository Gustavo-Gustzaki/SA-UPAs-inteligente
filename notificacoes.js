const botoesNotificacoes = document.querySelectorAll("[data-notificacoes]");
const painelNotificacoes = document.createElement("dialog");

painelNotificacoes.id = "painel-notificacoes";
painelNotificacoes.className = "painel-notificacoes";
painelNotificacoes.setAttribute("aria-labelledby", "titulo-notificacoes");
painelNotificacoes.innerHTML = `
    <div class="notificacoes-topo">
        <div>
            <h2 id="titulo-notificacoes">Notificações recentes</h2>
            <p>Avisos de demonstração</p>
        </div>
        <form method="dialog">
            <button type="submit" aria-label="Fechar notificações" autofocus>×</button>
        </form>
    </div>
    <ul class="notificacoes-lista">
        <li>
            <span class="notificacao-data">Hoje</span>
            <strong>Encontre uma UPA</strong>
            <p>Confira os endereços das unidades na lista de UPAs.</p>
        </li>
        <li>
            <span class="notificacao-data">Ontem</span>
            <strong>Veja como funciona a triagem</strong>
            <p>Consulte a página de triagem e alertas para entender a classificação por cores.</p>
        </li>
        <li>
            <span class="notificacao-data">Há 2 dias</span>
            <strong>Bem-vindo ao UPAs Inteligente</strong>
            <p>Explore os serviços disponíveis na página inicial.</p>
        </li>
    </ul>
`;

document.body.append(painelNotificacoes);

botoesNotificacoes.forEach((botao) => {
    botao.addEventListener("click", () => {
        painelNotificacoes.showModal();
    });
});

painelNotificacoes.addEventListener("click", (evento) => {
    if (evento.target === painelNotificacoes) {
        const { left, right, top, bottom } = painelNotificacoes.getBoundingClientRect();
        if (evento.clientX < left || evento.clientX >= right ||
            evento.clientY < top || evento.clientY >= bottom) {
            painelNotificacoes.close();
        }
    }
});
