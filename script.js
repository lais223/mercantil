
"use strict";

/* =====================================
   MERCANTIL NO PREÇO
===================================== */

/* CONFIGURAÇÕES */

const WHATSAPP = "5588999133926";
const SENHA_ADMIN = "123456";

/* PRODUTOS INICIAIS */

const produtosIniciais = [
    {id:1,nome:"Arroz 1kg",categoria:"Mercearia",preco:6.99,estoque:30,imagem:""},
    {id:2,nome:"Feijão Carioca 1kg",categoria:"Mercearia",preco:7.49,estoque:25,imagem:""},
    {id:3,nome:"Açúcar Refinado 1kg",categoria:"Mercearia",preco:4.99,estoque:40,imagem:""},
    {id:4,nome:"Óleo de Soja 900ml",categoria:"Mercearia",preco:7.99,estoque:20,imagem:""},
    {id:5,nome:"Leite Integral 1L",categoria:"Laticínios",preco:5.49,estoque:35,imagem:""},
    {id:6,nome:"Café 250g",categoria:"Mercearia",preco:12.99,estoque:18,imagem:""},
    {id:7,nome:"Macarrão 500g",categoria:"Mercearia",preco:3.99,estoque:40,imagem:""},
    {id:8,nome:"Detergente 500ml",categoria:"Limpeza",preco:2.49,estoque:30,imagem:""},
    {id:9,nome:"Sabonete 90g",categoria:"Higiene",preco:2.99,estoque:30,imagem:""},
    {id:10,nome:"Refrigerante 2L",categoria:"Bebidas",preco:8.99,estoque:20,imagem:""}
];

/* CATEGORIAS */

const categorias = [
    "Todas",
    "Mercearia",
    "Bebidas",
    "Laticínios",
    "Limpeza",
    "Higiene"
];

/* VARIÁVEIS */

let produtos = [];
let carrinho = [];
let pedidos = [];

let categoriaAtual = "Todas";
let pesquisaAtual = "";

let administradorLogado = false;
let abaAdmin = "produtos";

let proximoId = 11;

/* ARMAZENAMENTO */

function lerDados(chave, padrao) {
    try {
        const dados = localStorage.getItem(chave);
        return dados ? JSON.parse(dados) : padrao;
    } catch (erro) {
        console.error(erro);
        return padrao;
    }
}

function salvarDados(chave, dados) {
    try {
        localStorage.setItem(chave, JSON.stringify(dados));
        return true;
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Erro ao salvar os dados.");
        return false;
    }
}

function carregarDados() {

    produtos = lerDados("mercantil_produtos", null);

    if (!Array.isArray(produtos)) {
        produtos = produtosIniciais.map(p => ({...p}));
    }

    carrinho = lerDados("mercantil_carrinho", []);
    pedidos = lerDados("mercantil_pedidos", []);

    if (!Array.isArray(carrinho)) carrinho = [];
    if (!Array.isArray(pedidos)) pedidos = [];

    produtos = produtos.filter(p =>
        p &&
        Number.isFinite(Number(p.id)) &&
        typeof p.nome === "string" &&
        typeof p.categoria === "string" &&
        Number.isFinite(Number(p.preco)) &&
        Number.isFinite(Number(p.estoque))
    );

    carrinho = carrinho.filter(item => {
        const produto = produtos.find(p =>
            Number(p.id) === Number(item.id)
        );

        return produto &&
            Number.isInteger(Number(item.quantidade)) &&
            Number(item.quantidade) > 0 &&
            Number(item.quantidade) <= produto.estoque;
    });

    proximoId = produtos.length
        ? Math.max(...produtos.map(p => Number(p.id))) + 1
        : 1;

    salvarProdutos();
    salvarCarrinho();
}

function salvarProdutos() {
    return salvarDados("mercantil_produtos", produtos);
}

function salvarCarrinho() {
    return salvarDados("mercantil_carrinho", carrinho);
}

function salvarPedidos() {
    return salvarDados("mercantil_pedidos", pedidos);
}

/* FORMATAÇÃO */

function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escapeHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

/* NOTIFICAÇÕES */

function mostrarMensagem(mensagem) {

    const toast = document.getElementById("toast");

    if (!toast) {
        alert(mensagem);
        return;
    }

    toast.textContent = mensagem;
    toast.classList.remove("hidden");

    clearTimeout(window.mercantilToast);

    window.mercantilToast = setTimeout(() => {
        toast.classList.add("hidden");
    }, 3000);
}

/* =====================================
   CATEGORIAS
===================================== */

function renderizarCategorias() {

    const nav = document.getElementById("navCats");
    const container = document.getElementById("categories");

    if (!nav || !container) return;

    nav.innerHTML = "";
    container.innerHTML = "";

    categorias.forEach(categoria => {

        const botao = document.createElement("button");

        botao.type = "button";
        botao.textContent = categoria;

        if (categoriaAtual === categoria) {
            botao.classList.add("active");
        }

        botao.addEventListener("click", () => {
            setCategory(categoria);
        });

        nav.appendChild(botao);

        if (categoria === "Todas") return;

        const card = document.createElement("button");

        card.type = "button";
        card.className = "category-card";

        if (categoriaAtual === categoria) {
            card.classList.add("active");
        }

        card.innerHTML = `
            <span class="category-icon"></span>
            <strong>${escapeHTML(categoria)}</strong>
        `;

        card.addEventListener("click", () => {
            setCategory(categoria);
        });

        container.appendChild(card);
    });
}

/* SELECIONAR CATEGORIA */

function setCategory(categoria) {

    if (!categorias.includes(categoria)) {
        categoria = "Todas";
    }

    categoriaAtual = categoria;
    pesquisaAtual = "";

    const campo = document.getElementById("search");

    if (campo) campo.value = "";

    renderizarCategorias();
    renderizarProdutos();

    const titulo = document.getElementById("productsTitle");

    if (titulo) {
        titulo.textContent = categoria === "Todas"
            ? "Ofertas e produtos"
            : categoria;
    }
}

/* VALIDAR IMAGEM */

function imagemValida(endereco) {

    if (!endereco) return false;

    try {
        const url = new URL(endereco, window.location.href);

        return url.protocol === "http:" ||
               url.protocol === "https:";

    } catch {
        return false;
    }
}

/* MOSTRAR PRODUTOS */

function renderizarProdutos() {

    const container = document.getElementById("products");

    if (!container) return;

    container.innerHTML = "";

    const resultado = produtos.filter(produto => {

        const correspondeCategoria =
            categoriaAtual === "Todas" ||
            produto.categoria === categoriaAtual;

        const correspondePesquisa =
            produto.nome.toLowerCase().includes(
                pesquisaAtual.toLowerCase()
            );

        return correspondeCategoria && correspondePesquisa;
    });

    if (resultado.length === 0) {

        container.innerHTML = `
            <div class="empty-products">
                Nenhum produto encontrado.
            </div>
        `;

        return;
    }

    resultado.forEach(produto => {

        const card = document.createElement("article");

        card.className = "product-card";

        const imagem = imagemValida(produto.imagem)
            ? `
                <img
                    class="product-photo"
                    src="${escapeHTML(produto.imagem)}"
                    alt="${escapeHTML(produto.nome)}"
                >
            `
            : `
                <span class="no-image">
                    Imagem indisponível
                </span>
            `;

        card.innerHTML = `
            <div class="product-image">
                ${imagem}
            </div>

            <div class="product-info">

                <span class="product-category">
                    ${escapeHTML(produto.categoria)}
                </span>

                <h3 class="product-name">
                    ${escapeHTML(produto.nome)}
                </h3>

                <p class="product-price">
                    ${formatarPreco(produto.preco)}
                </p>

                <p class="product-stock">
                    ${produto.estoque > 0
                        ? "Disponível"
                        : "Produto esgotado"}
                </p>

                <button
                    class="btn btn-primary"
                    type="button"
                    data-add="${produto.id}"
                    ${produto.estoque <= 0 ? "disabled" : ""}
                >
                    Adicionar ao carrinho
                </button>

            </div>
        `;

        container.appendChild(card);
    });

    container.querySelectorAll(".product-photo").forEach(img => {

        img.addEventListener("error", function() {

            const aviso = document.createElement("span");

            aviso.className = "no-image";
            aviso.textContent = "Imagem indisponível";

            this.replaceWith(aviso);

        }, {once:true});

    });
}

/* PESQUISA */

function configurarPesquisa() {

    const campo = document.getElementById("search");

    if (!campo) return;

    campo.addEventListener("input", function() {

        pesquisaAtual = this.value.trim().toLowerCase();

        categoriaAtual = "Todas";

        renderizarCategorias();
        renderizarProdutos();

        const titulo = document.getElementById("productsTitle");

        if (titulo) {
            titulo.textContent = pesquisaAtual
                ? "Resultado da pesquisa"
                : "Ofertas e produtos";
        }
    });
}

/* ADICIONAR AO CARRINHO */

function adicionarCarrinho(id) {

    const produto = produtos.find(
        p => Number(p.id) === Number(id)
    );

    if (!produto) {
        mostrarMensagem("Produto não encontrado.");
        return;
    }

    const item = carrinho.find(
        p => Number(p.id) === Number(id)
    );

    const quantidade = item ? item.quantidade : 0;

    if (quantidade >= produto.estoque) {
        mostrarMensagem("Estoque insuficiente.");
        return;
    }

    if (item) {
        item.quantidade++;
    } else {
        carrinho.push({
            id: produto.id,
            quantidade: 1
        });
    }

    salvarCarrinho();

    atualizarContadorCarrinho();

    mostrarMensagem("Produto adicionado ao carrinho.");
}

document.addEventListener("click", function(event) {

    const botao = event.target.closest("[data-add]");

    if (botao) {
        adicionarCarrinho(botao.dataset.add);
    }
});

/* =====================================
   CONTADOR DO CARRINHO
===================================== */

function atualizarContadorCarrinho() {

    const contador = document.getElementById("cartCount");

    if (!contador) return;

    const quantidade = carrinho.reduce(
        (total, item) => total + item.quantidade,
        0
    );

    contador.textContent = quantidade;
}

/* ABRIR E FECHAR CARRINHO */

function openCart() {

    const overlay = document.getElementById("cartOverlay");

    if (!overlay) return;

    overlay.classList.add("show");

    renderizarCarrinho();
}

function closeCart() {

    document.getElementById("cartOverlay")
        ?.classList.remove("show");
}

/* MOSTRAR CARRINHO */

function renderizarCarrinho() {

    const container = document.getElementById("cartContent");

    if (!container) return;

    carrinho = carrinho.filter(item =>
        produtos.some(p => Number(p.id) === Number(item.id))
    );

    if (carrinho.length === 0) {

        container.innerHTML = `
            <div class="cart-empty">
                Seu carrinho está vazio.
            </div>
        `;

        salvarCarrinho();
        atualizarContadorCarrinho();

        return;
    }

    let total = 0;
    let html = "";

    carrinho.forEach(item => {

        const produto = produtos.find(
            p => Number(p.id) === Number(item.id)
        );

        if (!produto) return;

        const subtotal = produto.preco * item.quantidade;

        total += subtotal;

        html += `
            <div class="cart-item">

                <div class="cart-item-info">
                    <strong>${escapeHTML(produto.nome)}</strong>
                    <small>${formatarPreco(subtotal)}</small>
                </div>

                <div class="quantity">

                    <button type="button"
                        data-remove="${produto.id}">−</button>

                    <span>${item.quantidade}</span>

                    <button type="button"
                        data-plus="${produto.id}">+</button>

                </div>

            </div>
        `;
    });

    html += `
        <div class="cart-total">
            <span>Total:</span>
            <span>${formatarPreco(total)}</span>
        </div>

        <form class="cart-form" id="checkoutForm">

            <label>
                Nome completo
                <input
                    name="nome"
                    type="text"
                    maxlength="100"
                    required
                    placeholder="Digite seu nome"
                >
            </label>

            <label>
                Telefone com DDD 88
                <input
                    name="telefone"
                    id="telefoneCliente"
                    type="tel"
                    inputmode="numeric"
                    maxlength="15"
                    required
                    placeholder="(88) 99999-9999"
                >
            </label>

            <label>
                Forma de recebimento

                <select name="entrega" required>
                    <option value="">Selecione</option>

                    <option value="Entrega em casa">
                        Entrega em casa
                    </option>

                    <option value="Retirada no mercantil">
                        Retirada no mercantil
                    </option>
                </select>
            </label>

            <label>
                Endereço

                <input
                    name="endereco"
                    maxlength="200"
                    placeholder="Rua, número e bairro"
                >
            </label>

            <button class="btn btn-primary" type="submit">
                Finalizar pelo WhatsApp
            </button>

        </form>
    `;

    container.innerHTML = html;

    document.getElementById("checkoutForm")
        .addEventListener("submit", finalizarPedido);
}

/* ALTERAR QUANTIDADE */

function alterarQuantidade(id, variacao) {

    const item = carrinho.find(
        p => Number(p.id) === Number(id)
    );

    const produto = produtos.find(
        p => Number(p.id) === Number(id)
    );

    if (!item || !produto) return;

    const novaQuantidade = item.quantidade + variacao;

    if (novaQuantidade > produto.estoque) {
        mostrarMensagem("Estoque insuficiente.");
        return;
    }

    if (novaQuantidade <= 0) {

        carrinho = carrinho.filter(
            p => Number(p.id) !== Number(id)
        );

    } else {

        item.quantidade = novaQuantidade;

    }

    salvarCarrinho();

    atualizarContadorCarrinho();

    renderizarCarrinho();
}

document.addEventListener("click", function(event) {

    const menos = event.target.closest("[data-remove]");
    const mais = event.target.closest("[data-plus]");

    if (menos) {
        alterarQuantidade(menos.dataset.remove, -1);
    }

    if (mais) {
        alterarQuantidade(mais.dataset.plus, 1);
    }
});

/* VALIDAR TELEFONE - SOMENTE DDD 88 */

function validarTelefone(telefone) {

    const numero = telefone.replace(/\D/g, "");

    if (numero.length !== 10 && numero.length !== 11) {
        return false;
    }

    if (numero.substring(0, 2) !== "88") {
        return false;
    }

    const numeroLocal = numero.substring(2);

    if (numeroLocal.length === 9) {

        return numeroLocal[0] === "9" &&
            !/^(\d)\1+$/.test(numeroLocal);

    }

    if (numeroLocal.length === 8) {

        return /^[2-5]/.test(numeroLocal) &&
            !/^(\d)\1+$/.test(numeroLocal);

    }

    return false;
}

/* MÁSCARA DO TELEFONE */

document.addEventListener("input", function(event) {

    if (event.target.id !== "telefoneCliente") return;

    let numero = event.target.value.replace(/\D/g, "");

    numero = numero.substring(0, 11);

    if (numero.length <= 2) {

        event.target.value = numero;

    } else if (numero.length <= 10) {

        event.target.value =
            "(" + numero.substring(0, 2) + ") " +
            numero.substring(2, 6) +
            (numero.length > 6
                ? "-" + numero.substring(6)
                : "");

    } else {

        event.target.value =
            "(" + numero.substring(0, 2) + ") " +
            numero.substring(2, 7) + "-" +
            numero.substring(7);

    }
});

/* =====================================
   FINALIZAR PEDIDO
===================================== */

function finalizarPedido(event) {

    event.preventDefault();

    const form = event.target;

    if (!form.reportValidity()) return;

    const dados = new FormData(form);

    const nome = dados.get("nome").trim();
    const telefone = dados.get("telefone").trim();
    const entrega = dados.get("entrega");
    const endereco = dados.get("endereco").trim();

    if (!validarTelefone(telefone)) {

        mostrarMensagem(
            "Digite um telefone válido com DDD 88."
        );

        form.querySelector('[name="telefone"]').focus();

        return;
    }

    if (entrega === "Entrega em casa" && !endereco) {

        mostrarMensagem("Informe seu endereço.");

        return;
    }

    if (carrinho.length === 0) {

        mostrarMensagem("Seu carrinho está vazio.");

        return;
    }

    let total = 0;

    let mensagem = "PEDIDO - MERCANTIL NO PREÇO\n\n";

    mensagem += "Cliente: " + nome + "\n";
    mensagem += "Telefone: " + telefone + "\n";
    mensagem += "Recebimento: " + entrega + "\n";

    if (entrega === "Entrega em casa") {
        mensagem += "Endereço: " + endereco + "\n";
    }

    mensagem += "\nPRODUTOS:\n";

    const itensPedido = [];

    for (const item of carrinho) {

        const produto = produtos.find(
            p => Number(p.id) === Number(item.id)
        );

        if (!produto || item.quantidade > produto.estoque) {

            mostrarMensagem("Estoque insuficiente.");

            return;
        }

        const subtotal = produto.preco * item.quantidade;

        total += subtotal;

        itensPedido.push({
            nome: produto.nome,
            quantidade: item.quantidade,
            preco: produto.preco
        });

        mensagem +=
            produto.nome + " - " +
            item.quantidade + " unidade(s) - " +
            formatarPreco(subtotal) + "\n";
    }

    mensagem += "\nTOTAL: " + formatarPreco(total);

    const numeroWhatsApp = WHATSAPP.replace(/\D/g, "");

    if (numeroWhatsApp.length < 12) {

        mostrarMensagem("Configure o WhatsApp no script.js.");

        return;
    }

    const pedido = {
        id: Date.now(),
        cliente: nome,
        telefone: telefone,
        entrega: entrega,
        endereco: endereco,
        total: total,
        data: new Date().toLocaleString("pt-BR"),
        itens: itensPedido,
        status: "Aguardando confirmação"
    };

    pedidos.push(pedido);

    if (!salvarPedidos()) return;

    const url = "https://wa.me/" +
        numeroWhatsApp +
        "?text=" +
        encodeURIComponent(mensagem);

    window.open(url, "_blank");

    carrinho = [];

    salvarCarrinho();

    atualizarContadorCarrinho();

    renderizarCarrinho();

    mostrarMensagem("Pedido registrado com sucesso!");
}

/* =====================================
   ABRIR E FECHAR PAINEL
===================================== */

function openAdmin() {

    const modal = document.getElementById("adminModal");

    if (!modal) return;

    modal.classList.add("show");

    if (administradorLogado) {
        renderizarAdmin();
    } else {
        mostrarLogin();
    }
}

function closeAdmin() {

    document.getElementById("adminModal")
        ?.classList.remove("show");
}

/* LOGIN DO PROPRIETÁRIO */

function mostrarLogin() {

    const area = document.getElementById("adminArea");

    if (!area) return;

    area.innerHTML = `
        <div class="login-box">

            <h3>Acesso do proprietário</h3>

            <p>Digite sua senha para acessar o painel.</p>

            <form id="loginForm">

                <input
                    type="password"
                    id="adminPassword"
                    placeholder="Senha de acesso"
                    required
                >

                <button class="btn btn-primary" type="submit">
                    Entrar no painel
                </button>

            </form>

        </div>
    `;

    document.getElementById("loginForm")
        .addEventListener("submit", function(event) {

            event.preventDefault();

            const senha =
                document.getElementById("adminPassword").value;

            if (senha === SENHA_ADMIN) {

                administradorLogado = true;

                abaAdmin = "produtos";

                mostrarMensagem("Acesso autorizado.");

                renderizarAdmin();

            } else {

                mostrarMensagem("Senha incorreta.");

            }
        });
}

/* PAINEL PRINCIPAL */

function renderizarAdmin() {

    const area = document.getElementById("adminArea");

    if (!area) return;

    area.innerHTML = `
        <div class="admin-tabs">

            <button type="button"
                data-tab="produtos"
                class="${abaAdmin === "produtos" ? "active" : ""}">
                Produtos
            </button>

            <button type="button"
                data-tab="pedidos"
                class="${abaAdmin === "pedidos" ? "active" : ""}">
                Pedidos
            </button>

            <button type="button" data-tab="sair">
                Sair
            </button>

        </div>

        <div id="adminContent"></div>
    `;

    if (abaAdmin === "produtos") {
        renderizarAdminProdutos();
    }

    if (abaAdmin === "pedidos") {
        renderizarAdminPedidos();
    }
}

/* EVENTOS DAS ABAS */

document.addEventListener("click", function(event) {

    const botao = event.target.closest("[data-tab]");

    if (!botao) return;

    const aba = botao.dataset.tab;

    if (aba === "sair") {

        administradorLogado = false;

        closeAdmin();

        mostrarMensagem("Você saiu do painel.");

        return;
    }

    abaAdmin = aba;

    renderizarAdmin();
});

/* =====================================
   CADASTRO DE PRODUTOS
===================================== */

function renderizarAdminProdutos() {

    const area = document.getElementById("adminContent");

    if (!area) return;

    area.innerHTML = `
        <h3>Adicionar produto</h3>

        <form class="admin-form" id="produtoForm">

            <label>
                Nome do produto
                <input name="nome" required maxlength="100"
                    placeholder="Ex: Arroz 1kg">
            </label>

            <label>
                Categoria

                <select name="categoria" required>
                    <option value="">Selecione</option>

                    ${categorias.filter(c => c !== "Todas").map(c =>
                        `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`
                    ).join("")}

                </select>
            </label>

            <label>
                Preço (R$)
                <input name="preco" type="number"
                    min="0.01" step="0.01" required>
            </label>

            <label>
                Estoque
                <input name="estoque" type="number"
                    min="0" step="1" required>
            </label>

            <label class="full">
                Endereço da imagem
                <input name="imagem" type="url"
                    placeholder="https://exemplo.com/produto.jpg">
            </label>

            <button class="btn btn-primary full" type="submit">
                Cadastrar produto
            </button>

        </form>

        <hr style="margin:25px 0;border:0;border-top:1px solid #eee;">

        <h3>Produtos cadastrados</h3>

        <div class="admin-list" id="listaAdminProdutos"></div>
    `;

    document.getElementById("produtoForm")
        .addEventListener("submit", cadastrarProduto);

    atualizarListaAdminProdutos();
}

/* CADASTRAR PRODUTO */

function cadastrarProduto(event) {

    event.preventDefault();

    const dados = new FormData(event.target);

    const nome = dados.get("nome").trim();
    const categoria = dados.get("categoria");
    const preco = Number(dados.get("preco"));
    const estoque = Number(dados.get("estoque"));
    const imagem = dados.get("imagem").trim();

    if (
        !nome ||
        !categorias.includes(categoria) ||
        categoria === "Todas" ||
        !Number.isFinite(preco) ||
        preco <= 0 ||
        !Number.isInteger(estoque) ||
        estoque < 0
    ) {

        mostrarMensagem("Confira os dados do produto.");

        return;
    }

    if (imagem && !imagemValida(imagem)) {

        mostrarMensagem("Endereço da imagem inválido.");

        return;
    }

    const produto = {
        id: proximoId++,
        nome,
        categoria,
        preco,
        estoque,
        imagem
    };

    produtos.push(produto);

    if (!salvarProdutos()) return;

    renderizarProdutos();

    atualizarListaAdminProdutos();

    event.target.reset();

    mostrarMensagem("Produto cadastrado com sucesso!");
}

/* LISTA ADMINISTRATIVA */


function atualizarListaAdminProdutos() {

    const lista = document.getElementById("listaAdminProdutos");

    if (!lista) return;

    if (produtos.length === 0) {
        lista.textContent = "Nenhum produto cadastrado.";
        return;
    }

    lista.innerHTML = produtos.map(produto => `
        <div class="admin-list-item">

            <div>
                <strong>${escapeHTML(produto.nome)}</strong>

                <small>
                    ${escapeHTML(produto.categoria)}
                    | ${formatarPreco(produto.preco)}
                    | Estoque: ${produto.estoque}
                </small>
            </div>

            <div class="product-admin-actions">

                <button
                    type="button"
                    class="btn btn-soft"
                    data-edit-product="${produto.id}"
                >
                    Editar
                </button>

                <button
                    class="danger-button"
                    type="button"
                    data-delete-product="${produto.id}"
                >
                    Excluir
                </button>

            </div>

        </div>
    `).join("");
}

/* =====================================
   EDITAR PRODUTO
===================================== */

function editarProduto(id) {

    if (!administradorLogado) return;

    const produto = produtos.find(
        p => Number(p.id) === Number(id)
    );

    if (!produto) {
        mostrarMensagem("Produto não encontrado.");
        return;
    }

    const area = document.getElementById("adminContent");

    if (!area) return;

    area.innerHTML = `
        <h3>Editar produto</h3>

        <form class="admin-form" id="editarProdutoForm">

            <label>
                Nome do produto

                <input
                    name="nome"
                    type="text"
                    maxlength="100"
                    value="${escapeHTML(produto.nome)}"
                    required
                >
            </label>

            <label>
                Categoria

                <select name="categoria" required>

                    ${categorias
                        .filter(c => c !== "Todas")
                        .map(c => `
                            <option
                                value="${escapeHTML(c)}"
                                ${produto.categoria === c ? "selected" : ""}
                            >
                                ${escapeHTML(c)}
                            </option>
                        `).join("")}

                </select>
            </label>

            <label>
                Preço (R$)

                <input
                    name="preco"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value="${produto.preco}"
                    required
                >
            </label>

            <label>
                Estoque

                <input
                    name="estoque"
                    type="number"
                    min="0"
                    step="1"
                    value="${produto.estoque}"
                    required
                >
            </label>

            <label class="full">
                Imagem do produto

                <input
                    name="imagem"
                    type="url"
                    value="${escapeHTML(produto.imagem || "")}"
                    placeholder="https://exemplo.com/imagem.jpg"
                >
            </label>

            <div class="full product-admin-actions">

                <button
                    type="submit"
                    class="btn btn-primary"
                >
                    Salvar alterações
                </button>

                <button
                    type="button"
                    class="btn btn-soft"
                    id="cancelarEdicao"
                >
                    Cancelar
                </button>

            </div>

        </form>
    `;

    document.getElementById("editarProdutoForm")
        .addEventListener("submit", function(event) {

            event.preventDefault();

            const dados = new FormData(event.target);

            const nome = dados.get("nome").trim();
            const categoria = dados.get("categoria");
            const preco = Number(dados.get("preco"));
            const estoque = Number(dados.get("estoque"));
            const imagem = dados.get("imagem").trim();

            if (
                !nome ||
                !categorias.includes(categoria) ||
                categoria === "Todas" ||
                !Number.isFinite(preco) ||
                preco <= 0 ||
                !Number.isInteger(estoque) ||
                estoque < 0
            ) {
                mostrarMensagem("Confira os dados do produto.");
                return;
            }

            if (imagem && !imagemValida(imagem)) {
                mostrarMensagem("Endereço da imagem inválido.");
                return;
            }

            produto.nome = nome;
            produto.categoria = categoria;
            produto.preco = preco;
            produto.estoque = estoque;
            produto.imagem = imagem;

            // Ajustar carrinho caso o estoque tenha diminuído
            carrinho = carrinho.map(item => {

                if (Number(item.id) === Number(produto.id)) {
                    return {
                        ...item,
                        quantidade: Math.min(
                            item.quantidade,
                            produto.estoque
                        )
                    };
                }

                return item;

            }).filter(item => item.quantidade > 0);

            if (!salvarProdutos() || !salvarCarrinho()) {
                mostrarMensagem("Não foi possível salvar tudo. Confira o armazenamento.");
                return;
            }

            renderizarProdutos();
            atualizarContadorCarrinho();
            renderizarAdminProdutos();

            mostrarMensagem("Produto atualizado com sucesso!");

        });

    document.getElementById("cancelarEdicao")
        .addEventListener("click", () => {
            renderizarAdminProdutos();
        });
}

/* CLIQUE NO BOTÃO EDITAR */

document.addEventListener("click", function(event) {

    const botao = event.target.closest("[data-edit-product]");

    if (!botao || !administradorLogado) return;

    editarProduto(botao.dataset.editProduct);

});


/* EXCLUIR PRODUTO */

document.addEventListener("click", function(event) {

    const botao = event.target.closest("[data-delete-product]");

    if (!botao || !administradorLogado) return;

    const id = Number(botao.dataset.deleteProduct);

    if (!confirm("Deseja realmente excluir este produto?")) {
        return;
    }

    produtos = produtos.filter(p => Number(p.id) !== id);

    carrinho = carrinho.filter(p => Number(p.id) !== id);

    salvarProdutos();
    salvarCarrinho();

    atualizarContadorCarrinho();

    renderizarProdutos();
    renderizarCarrinho();

    atualizarListaAdminProdutos();

    mostrarMensagem("Produto excluído.");
});

/* =====================================
   CONSULTAR PEDIDOS
===================================== */

function renderizarAdminPedidos() {

    const area = document.getElementById("adminContent");

    if (!area) return;

    if (pedidos.length === 0) {

        area.innerHTML = `
            <h3>Pedidos recebidos</h3>
            <p>Nenhum pedido registrado.</p>
        `;

        return;
    }

    area.innerHTML = `
        <h3>Pedidos recebidos</h3>

        <div class="admin-list">

            ${pedidos.slice().reverse().map(pedido => `

                <div class="admin-list-item">

                    <div>

                        <strong>${escapeHTML(pedido.cliente)}</strong>

                        <small>
                            ${escapeHTML(pedido.data)}
                            | ${formatarPreco(pedido.total)}
                        </small>

                        <small>
                            Telefone: ${escapeHTML(pedido.telefone)}
                        </small>

                        <small>
                            Recebimento: ${escapeHTML(pedido.entrega)}
                        </small>

                        <small>
                            Status: ${escapeHTML(pedido.status)}
                        </small>

                        <small>
                            ${pedido.itens.map(item =>
                                escapeHTML(item.nome) +
                                " x " + Number(item.quantidade)
                            ).join(", ")}
                        </small>

                    </div>

                </div>

            `).join("")}

        </div>
    `;
}

/* =====================================
   FECHAR COM ESC
===================================== */

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        closeCart();
        closeAdmin();
    }

});

/* =====================================
   INICIALIZAR SITE
===================================== */

function iniciarMercantil() {

    carregarDados();

    renderizarCategorias();

    renderizarProdutos();

    configurarPesquisa();

    atualizarContadorCarrinho();

    console.log(
        "Mercantil no Preço iniciado com sucesso!"
    );
}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        iniciarMercantil
    );

} else {

    iniciarMercantil();

}
