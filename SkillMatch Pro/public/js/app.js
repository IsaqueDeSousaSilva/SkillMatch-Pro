const inicio = document.querySelector(".hero");
const sobre = document.querySelector(".about");
const loginSection = document.getElementById("login-section");
const cadastroSection = document.getElementById("cadastro-section");
const painelCliente = document.getElementById("painel-cliente");
const painelProfissional = document.getElementById("painel-profissional");
const btnTema = document.getElementById("btnTema");
const botoesAutenticacao = document.getElementById("botoes-autenticacao");

function atualizarNavegacao(logado) {
  botoesAutenticacao.classList.toggle("hidden", logado);
  btnTema.classList.toggle("hidden", logado);
  document.body.classList.toggle("usuario-logado", logado);
}

function aplicarTema(tema) {
  document.body.classList.toggle("dark-theme", tema === "escuro");

  const textoTema = tema === "escuro" ? "☀️ Modo claro" : "🌙 Modo escuro";

  btnTema.textContent = textoTema;

  document
    .querySelectorAll('[data-profile-action="theme"]')
    .forEach((botao) => {
      botao.textContent = textoTema;
    });
}

const temaSalvo = localStorage.getItem("tema");
const temaInicial = temaSalvo || "escuro";

aplicarTema(temaInicial);

btnTema.addEventListener("click", () => {
  const temaAtual = document.body.classList.contains("dark-theme")
    ? "escuro"
    : "claro";

  const novoTema = temaAtual === "escuro" ? "claro" : "escuro";

  localStorage.setItem("tema", novoTema);
  aplicarTema(novoTema);
});

const areasCliente = [
  "area-catalogo",
  "area-meus-agendamentos",
  "area-avaliar-servicos",
  "area-pagamentos-cliente",
  "area-perfil-publico",
  "area-agendamento",
  "area-favoritos",
  "area-confirmar-servicos",
  "area-notificacoes",
  "area-seguranca-conta",
  "area-suporte",
  "area-chat",
];

const areasProfissional = [
  "area-servicos",
  "area-avaliacoes-profissional",
  "area-agendamentos-profissional",
  "area-pagamentos-profissional",
  "area-editar-perfil",
  "conteudo-disponibilidade",
  "area-desempenho-profissional",
  "area-notificacoes",
  "area-seguranca-conta",
  "area-suporte",
  "area-chat",
];

const areasAdmin = [];

function posicionarAreasCompartilhadas(role) {
  const destino = document.querySelector(
    role === "profissional"
      ? "#painel-profissional .dashboard-content"
      : "#painel-cliente .dashboard-content",
  );
  if (!destino) return;
  [
    "area-notificacoes",
    "area-seguranca-conta",
    "area-chat",
    "area-suporte",
  ].forEach((id) => {
    const elemento = document.getElementById(id);
    if (elemento) destino.appendChild(elemento);
  });
}

function abrirAreaUnica(area) {
  const usuario = JSON.parse(sessionStorage.getItem("usuario"));

  if (
    usuario &&
    (usuario.role === "cliente" || usuario.role === "profissional")
  ) {
    posicionarAreasCompartilhadas(usuario.role);
  }

  const areas =
    usuario && usuario.role === "profissional"
      ? areasProfissional
      : usuario && usuario.role === "admin"
        ? areasAdmin
        : areasCliente;

  areas.forEach((id) => {
    const elemento = document.getElementById(id);

    if (elemento) {
      elemento.classList.add("hidden");
    }
  });

  const estavaAberta = area.classList.contains("hidden");

  if (estavaAberta) {
    area.classList.remove("hidden");

    const painel = area.closest(".dashboard");
    const boasVindas = painel?.querySelector(".dashboard-welcome");

    if (boasVindas) {
      boasVindas.classList.add("hidden");
    }

    area.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const textoDisponibilidade = document.getElementById(
    "texto-toggle-disponibilidade",
  );

  if (textoDisponibilidade) {
    textoDisponibilidade.textContent = "Configurar horários";
  }

  return estavaAberta;
}

function abrirTela(tela) {
  inicio.classList.add("hidden");
  sobre.classList.add("hidden");
  loginSection.classList.add("hidden");
  cadastroSection.classList.add("hidden");
  painelCliente.classList.add("hidden");
  painelProfissional.classList.add("hidden");

  if (tela === "inicio") {
    inicio.classList.remove("hidden");
    sobre.classList.remove("hidden");
  }

  if (tela === "login") {
    loginSection.classList.remove("hidden");
  }

  if (tela === "cadastro") {
    cadastroSection.classList.remove("hidden");
  }

  if (tela === "cliente") {
    painelCliente.classList.remove("hidden");
  }

  if (tela === "profissional") {
    painelProfissional.classList.remove("hidden");
  }

  const painelAdmin = document.getElementById("painel-admin");
  if (painelAdmin) painelAdmin.classList.toggle("hidden", tela !== "admin");

  window.scrollTo(0, 0);
}

document.getElementById("btnLogin").addEventListener("click", () => {
  abrirTela("login");
});

document.getElementById("btnCadastro").addEventListener("click", () => {
  abrirTela("cadastro");
});

document.getElementById("linkCadastro").addEventListener("click", (event) => {
  event.preventDefault();
  abrirTela("cadastro");
});

document.getElementById("linkLogin").addEventListener("click", (event) => {
  event.preventDefault();
  abrirTela("login");
});

document.getElementById("btnVoltarLogin").addEventListener("click", () => {
  abrirTela("inicio");
});

document.getElementById("btnVoltarCadastro").addEventListener("click", () => {
  abrirTela("inicio");
});

document.getElementById("btnBuscar").addEventListener("click", () => {
  abrirTela("cadastro");
  document.getElementById("cadastroTipo").value = "cliente";
});

document.getElementById("btnOferecer").addEventListener("click", () => {
  abrirTela("cadastro");
  document.getElementById("cadastroTipo").value = "profissional";
});

document
  .getElementById("formCadastro")
  .addEventListener("submit", async (event) => {
    event.preventDefault();

    const usuario = {
      name: document.getElementById("cadastroNome").value,
      email: document.getElementById("cadastroEmail").value,
      password: document.getElementById("cadastroSenha").value,
      phone: document.getElementById("cadastroTelefone").value,
      city: document.getElementById("cadastroCidade").value,
      role: document.getElementById("cadastroTipo").value,
    };

    try {
      const resposta = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(usuario),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        alert(resultado.mensagem);
        return;
      }

      alert(resultado.mensagem);

      document.getElementById("formCadastro").reset();

      abrirTela("login");

      document.getElementById("loginEmail").value = usuario.email;
    } catch (error) {
      console.error("Erro no cadastro:", error);
      alert("Não foi possível conectar ao servidor.");
    }
  });

document
  .getElementById("formLogin")
  .addEventListener("submit", async (event) => {
    event.preventDefault();

    const dados = {
      email: document.getElementById("loginEmail").value,
      password: document.getElementById("loginPassword").value,
    };

    try {
      const resposta = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(dados),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        alert(resultado.mensagem);
        return;
      }

      alert(resultado.mensagem);

      sessionStorage.setItem("usuario", JSON.stringify(resultado.usuario));

      document.getElementById("formLogin").reset();

      console.log("Usuário autenticado:", resultado.usuario);

      direcionarUsuario(resultado.usuario);
    } catch (error) {
      console.error("Erro no login:", error);
      alert("Não foi possível conectar ao servidor.");
    }
  });

function limparDadosUsuario() {
  const elementos = [
    "lista-pagamentos-pendentes",
    "historico-pagamentos-cliente",
    "lista-pagamentos-profissional",
    "lista-agendamentos-profissional",
    "lista-meus-agendamentos",
    "lista-servicos-avaliacao",
    "lista-avaliacoes-profissional",
    "lista-meus-servicos",
    "lista-horarios-disponibilidade",
    "lista-favoritos",
    "lista-comprovacoes",
    "lista-notificacoes",
    "lista-denuncias",
    "metricas-profissional",
  ];

  elementos.forEach((id) => {
    const elemento = document.getElementById(id);

    if (elemento) {
      elemento.innerHTML = "";
    }
  });

  const areas = [
    "area-servicos",
    "area-agendamentos-profissional",
    "area-meus-agendamentos",
    "area-avaliar-servicos",
    "area-avaliacoes-profissional",
    "area-pagamentos-cliente",
    "area-pagamentos-profissional",
    "area-editar-perfil",
    "area-favoritos",
    "area-confirmar-servicos",
    "area-desempenho-profissional",
    "area-notificacoes",
    "area-seguranca-conta",
    "area-suporte",
    "area-chat",
  ];

  areas.forEach((id) => {
    const elemento = document.getElementById(id);

    if (elemento) {
      elemento.classList.add("hidden");
    }
  });
}

async function sair() {
  try {
    const resposta = await fetch("/api/auth/logout", {
      method: "POST",
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    sessionStorage.removeItem("usuario");

    limparDadosUsuario();
    atualizarNavegacao(false);

    abrirTela("inicio");

    alert("Você saiu da sua conta.");
  } catch (error) {
    console.error("Erro ao sair:", error);
    alert("Não foi possível encerrar a sessão.");
  }
}

document.getElementById("logout-cliente")?.addEventListener("click", sair);
document.getElementById("logout-profissional")?.addEventListener("click", sair);
document.getElementById("logout-admin")?.addEventListener("click", sair);

function direcionarUsuario(usuario) {
  sessionStorage.setItem("usuario", JSON.stringify(usuario));
  atualizarNavegacao(true);
  atualizarCabecalhoUsuario(usuario);

  if (usuario.role === "cliente") {
    posicionarAreasCompartilhadas("cliente");
    document.getElementById("nome-cliente").textContent = usuario.name;
    abrirTela("cliente");
    atualizarContadorNotificacoes();
    verificarFotoPerfilObrigatoria();
  } else if (usuario.role === "profissional") {
    posicionarAreasCompartilhadas("profissional");
    document.getElementById("nome-profissional").textContent = usuario.name;
    abrirTela("profissional");
    carregarDisponibilidade();
    atualizarContadorNotificacoes();
    verificarFotoPerfilObrigatoria();
  } else if (usuario.role === "admin") {
    abrirTela("admin");
    carregarDenunciasAdmin();
  } else {
    abrirTela("inicio");
  }
}

function atualizarCabecalhoUsuario(usuario) {
  if (!usuario) return;

  document.querySelectorAll("[data-user-name]").forEach((elemento) => {
    elemento.textContent = usuario.name || "Usuário";
  });

  document.querySelectorAll("[data-user-role-label]").forEach((elemento) => {
  elemento.textContent =
    usuario.role === "profissional"
      ? "Perfil profissional"
      : usuario.role === "admin"
        ? "Perfil administrador"
        : "Perfil cliente";
});

  document.querySelectorAll("[data-user-avatar]").forEach((imagem) => {
    imagem.onerror = () => {
      imagem.onerror = null;
      imagem.src =
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='32' fill='%23ddd6fe'/%3E%3Ccircle cx='32' cy='24' r='12' fill='%238b5cf6'/%3E%3Cpath d='M10 58c2-13 11-20 22-20s20 7 22 20' fill='%238b5cf6'/%3E%3C/svg%3E";
    };

    if (usuario.id) {
      imagem.src = `/api/media/foto-perfil/${usuario.id}?atualizado=${Date.now()}`;
    }
  });

  document.querySelectorAll(".profile-menu-wrap").forEach((envoltorio) => {
    const botao = envoltorio.querySelector(".profile-menu-trigger");
    const menu = envoltorio.querySelector(".profile-dropdown");

    if (!botao || !menu || botao.dataset.configurado === "sim") return;

    botao.dataset.configurado = "sim";

    botao.addEventListener("click", (evento) => {
      evento.stopPropagation();

      const abrir = menu.classList.contains("hidden");

      document.querySelectorAll(".profile-dropdown").forEach((outroMenu) => {
        outroMenu.classList.add("hidden");
      });

      document
        .querySelectorAll(".profile-menu-trigger")
        .forEach((outroBotao) => {
          outroBotao.setAttribute("aria-expanded", "false");
        });

      menu.classList.toggle("hidden", !abrir);
      botao.setAttribute("aria-expanded", String(abrir));
    });

    menu
      .querySelector('[data-profile-action="settings"]')
      ?.addEventListener("click", () => {
        menu.classList.add("hidden");

        const id =
          usuario.role === "profissional"
            ? "btn-seguranca-profissional"
            : "btn-seguranca-cliente";

        document.getElementById(id)?.click();
      });

    menu
      .querySelector('[data-profile-action="help"]')
      ?.addEventListener("click", () => {
        menu.classList.add("hidden");

        const id =
          usuario.role === "profissional"
            ? "btn-suporte-profissional"
            : "btn-suporte-cliente";

        document.getElementById(id)?.click();
      });

    menu
      .querySelector('[data-profile-action="theme"]')
      ?.addEventListener("click", () => {
        const temaAtual = document.body.classList.contains("dark-theme")
          ? "escuro"
          : "claro";

        const novoTema = temaAtual === "escuro" ? "claro" : "escuro";

        localStorage.setItem("tema", novoTema);
        aplicarTema(novoTema);
      });

    menu
      .querySelector('[data-profile-action="logout"]')
      ?.addEventListener("click", () => {
        menu.classList.add("hidden");
        sair();
      });
  });
}

document.addEventListener("click", (evento) => {
  if (!evento.target.closest(".profile-menu-wrap")) {
    document.querySelectorAll(".profile-dropdown").forEach((menu) => {
      menu.classList.add("hidden");
    });

    document.querySelectorAll(".profile-menu-trigger").forEach((botao) => {
      botao.setAttribute("aria-expanded", "false");
    });
  }
});

async function verificarFotoPerfilObrigatoria() {
  try {
    const resposta = await fetch("/api/media/foto-perfil/status", {
      credentials: "same-origin",
    });
    if (!resposta.ok) return;
    const dados = await resposta.json();
    const usuario = JSON.parse(sessionStorage.getItem("usuario") || "null");
    const painel =
      usuario?.role === "profissional"
        ? document.getElementById("painel-profissional")
        : document.getElementById("painel-cliente");
    const menu = painel?.querySelector(".sidebar-menu");
    if (!menu) return;
    menu.querySelectorAll(".sidebar-link").forEach((botao) => {
      const permitido =
        botao.id.includes("seguranca") ||
        botao.id.includes("perfil-cliente") ||
        botao.id.startsWith("logout-");
      botao.disabled = !dados.possui_foto && !permitido;
      botao.title =
        !dados.possui_foto && !permitido
          ? "Cadastre sua foto de perfil para liberar o painel."
          : "";
    });
    if (!dados.possui_foto) {
      const area = document.getElementById("area-seguranca-conta");
      if (area) {
        abrirAreaUnica(area);
        const foto = document.getElementById("form-foto-perfil");
        foto?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      alert(
        "Para utilizar o SkillMatch Pro, primeiro cadastre sua foto de perfil. Ela ajudará clientes e profissionais a se reconhecerem.",
      );
    } else {
      const preview = document.getElementById("preview-foto-perfil");
      if (preview && usuario?.id)
        preview.src = `/api/media/foto-perfil/${usuario.id}`;
    }
  } catch (error) {
    console.error("Erro ao verificar foto de perfil:", error);
  }
}

async function verificarSessaoAtiva() {
  try {
    const resposta = await fetch("/api/auth/me", {
      credentials: "same-origin",
    });

    if (!resposta.ok) {
      sessionStorage.removeItem("usuario");
      atualizarNavegacao(false);
      abrirTela("inicio");
      return;
    }

    const resultado = await resposta.json();

    direcionarUsuario(resultado.usuario);
  } catch (error) {
    console.error("Erro ao verificar sessão:", error);
  }
}

const btnGerenciarServicos = document.getElementById("btn-gerenciar-servicos");
const areaServicos = document.getElementById("area-servicos");
const formServico = document.getElementById("form-servico");
const campoCategoria = document.getElementById("categoria-servico");
const listaMeusServicos = document.getElementById("lista-meus-servicos");

btnGerenciarServicos.addEventListener("click", () => {
  if (abrirAreaUnica(areaServicos)) {
    carregarCategorias();
    carregarMeusServicos();
  }
});

async function carregarCategorias() {
  try {
    const resposta = await fetch("/api/services/categorias");
    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    campoCategoria.innerHTML =
      '<option value="">Selecione uma categoria</option>';

    resultado.categorias.forEach((categoria) => {
      const opcao = document.createElement("option");

      opcao.value = categoria.id;
      opcao.textContent = categoria.name;

      campoCategoria.appendChild(opcao);
    });
  } catch (error) {
    console.error("Erro ao carregar categorias:", error);
    alert("Não foi possível carregar as categorias.");
  }
}

formServico.addEventListener("submit", async (event) => {
  event.preventDefault();

  const servico = {
    title: document.getElementById("titulo-servico").value,
    category_id: Number(campoCategoria.value),
    description: document.getElementById("descricao-servico").value,
    price: Number(document.getElementById("preco-servico").value),
    duration_minutes: Number(document.getElementById("duracao-servico").value),
  };

  try {
    const resposta = await fetch("/api/services", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify(servico),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    alert(resultado.mensagem);

    formServico.reset();

    carregarMeusServicos();
  } catch (error) {
    console.error("Erro ao cadastrar serviço:", error);
    alert("Não foi possível cadastrar o serviço.");
  }
});

async function carregarMeusServicos() {
  try {
    const resposta = await fetch("/api/services/meus-servicos", {
      credentials: "same-origin",
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    listaMeusServicos.innerHTML = "";

    if (resultado.servicos.length === 0) {
      listaMeusServicos.textContent = "Você ainda não cadastrou serviços.";
      return;
    }

    resultado.servicos.forEach((servico) => {
      const card = document.createElement("div");
      card.classList.add("dashboard-card");

      const titulo = document.createElement("h4");
      titulo.textContent = servico.title;

      const categoria = document.createElement("p");
      categoria.textContent = "Categoria: " + servico.category;

      const descricao = document.createElement("p");
      descricao.textContent = servico.description || "Sem descrição.";

      const preco = document.createElement("p");
      preco.textContent =
        "Preço: R$ " + Number(servico.price).toFixed(2).replace(".", ",");

      const duracao = document.createElement("p");
      duracao.textContent =
        "Duração estimada: " +
        (servico.duration_minutes >= 60
          ? servico.duration_minutes / 60 + " hora(s)"
          : servico.duration_minutes + " minutos");

      const btnEditar = document.createElement("button");
      btnEditar.textContent = "Editar";
      btnEditar.classList.add("btn-primary");

      btnEditar.addEventListener("click", () => {
        editarServico(servico);
      });

      const btnExcluir = document.createElement("button");
      btnExcluir.textContent = "Excluir";
      btnExcluir.classList.add("btn-secondary");

      btnExcluir.addEventListener("click", () => {
        excluirServico(servico.id);
      });

      card.appendChild(titulo);
      card.appendChild(categoria);
      card.appendChild(descricao);
      card.appendChild(preco);
      card.appendChild(duracao);
      const acoes = document.createElement("div");
      acoes.classList.add("service-card-actions");
      acoes.append(btnEditar, btnExcluir);
      card.appendChild(acoes);

      listaMeusServicos.appendChild(card);
    });
  } catch (error) {
    console.error("Erro ao listar serviços:", error);
    alert("Não foi possível carregar seus serviços.");
  }
}

async function editarServico(servico) {
  try {
    const respostaCategorias = await fetch("/api/services/categorias");
    const resultadoCategorias = await respostaCategorias.json();

    if (!respostaCategorias.ok) {
      alert(resultadoCategorias.mensagem);
      return;
    }

    const categorias = resultadoCategorias.categorias;

    const titulo = prompt("Nome do serviço:", servico.title);
    if (titulo === null) return;

    const descricao = prompt("Descrição:", servico.description || "");
    if (descricao === null) return;

    const preco = prompt("Preço:", servico.price);
    if (preco === null) return;

    const listaCategorias = categorias
      .map((categoria, indice) => indice + 1 + " - " + categoria.name)
      .join("\n");

    const categoriaEscolhida = prompt(
      "Escolha uma categoria:\n" + listaCategorias,
      String(
        categorias.findIndex((item) => item.id === servico.category_id) + 1,
      ),
    );

    if (categoriaEscolhida === null) return;

    const indiceCategoria = Number(categoriaEscolhida) - 1;
    const categoria = categorias[indiceCategoria];

    if (!categoria) {
      alert("Categoria inválida.");
      return;
    }

    const duracao = prompt(
      "Duração estimada em minutos:",
      servico.duration_minutes || 60,
    );

    if (duracao === null) return;

    const dados = {
      title: titulo,
      description: descricao,
      price: Number(preco),
      category_id: categoria.id,
      duration_minutes: Number(duracao),
    };

    if (
      !dados.title.trim() ||
      !Number.isFinite(dados.price) ||
      dados.price < 0 ||
      !Number.isInteger(dados.duration_minutes) ||
      dados.duration_minutes <= 0 ||
      dados.duration_minutes > 1440
    ) {
      alert("Preencha os dados corretamente.");
      return;
    }

    const resposta = await fetch(`/api/services/${servico.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify(dados),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    alert(resultado.mensagem);
    carregarMeusServicos();
  } catch (error) {
    console.error("Erro ao editar serviço:", error);
    alert("Não foi possível editar o serviço.");
  }
}

async function excluirServico(id) {
  const confirmar = confirm("Deseja realmente excluir este serviço?");

  if (!confirmar) return;

  try {
    const resposta = await fetch(`/api/services/${id}`, {
      method: "DELETE",
      credentials: "same-origin",
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    alert(resultado.mensagem);
    carregarMeusServicos();
  } catch (error) {
    console.error("Erro ao excluir serviço:", error);
    alert("Não foi possível excluir o serviço.");
  }
}

async function carregarCategorias() {
  const campoCategoria = document.getElementById("categoria-servico");

  try {
    const resposta = await fetch("/api/services/categorias");
    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    campoCategoria.innerHTML =
      '<option value="">Selecione uma categoria</option>';

    resultado.categorias.forEach((categoria) => {
      const opcao = document.createElement("option");

      opcao.value = categoria.id;
      opcao.textContent = categoria.name;

      campoCategoria.appendChild(opcao);
    });
  } catch (error) {
    console.error("Erro ao carregar categorias:", error);
    alert("Não foi possível carregar as categorias.");
  }
}

const btnBuscarServicos = document.getElementById("btn-buscar-servicos");
const areaCatalogo = document.getElementById("area-catalogo");
const listaCatalogo = document.getElementById("lista-catalogo");
const pesquisaServico = document.getElementById("pesquisa-servico");
const filtroCategoria = document.getElementById("filtro-categoria");

btnBuscarServicos.addEventListener("click", () => {
  if (abrirAreaUnica(areaCatalogo)) {
    carregarCatalogo();
    carregarCategoriasCatalogo();
  }
});

async function carregarCategoriasCatalogo() {
  try {
    const resposta = await fetch("/api/services/categorias");
    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    filtroCategoria.innerHTML = '<option value="">Todas as categorias</option>';

    resultado.categorias.forEach((categoria) => {
      const opcao = document.createElement("option");
      opcao.value = categoria.id;
      opcao.textContent = categoria.name;
      filtroCategoria.appendChild(opcao);
    });
  } catch (error) {
    console.error("Erro ao carregar categorias:", error);
  }
}

async function carregarCatalogo() {
  try {
    await carregarIdsFavoritos();
    const resposta = await fetch("/api/services/catalogo", {
      credentials: "same-origin",
    });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      listaCatalogo.textContent = resultado.mensagem;
      return;
    }

    servicosCatalogo = resultado.servicos;
    exibirCatalogo(resultado.servicos);
  } catch (error) {
    console.error("Erro ao carregar catálogo:", error);
    listaCatalogo.textContent = "Não foi possível carregar os serviços.";
  }
}

function exibirCatalogo(servicos) {
  listaCatalogo.innerHTML = "";

  const termo = pesquisaServico.value.toLowerCase();
  const categoriaSelecionada = filtroCategoria.value;

  const filtrados = servicos.filter((servico) => {
    const correspondePesquisa =
      servico.title.toLowerCase().includes(termo) ||
      servico.professional.toLowerCase().includes(termo) ||
      servico.category.toLowerCase().includes(termo) ||
      (servico.description || "").toLowerCase().includes(termo);

    const correspondeCategoria =
      !categoriaSelecionada ||
      String(servico.category_id) === categoriaSelecionada;

    return correspondePesquisa && correspondeCategoria;
  });

  if (filtrados.length === 0) {
    listaCatalogo.textContent = "Nenhum serviço encontrado.";
    return;
  }

  filtrados.forEach((servico) => {
    const card = document.createElement("div");
    card.classList.add("dashboard-card");

    const titulo = document.createElement("h3");
    titulo.textContent = servico.title;

    const profissional = document.createElement("p");
    profissional.textContent = "Profissional: " + servico.professional;

    const categoria = document.createElement("p");
    categoria.textContent = "Categoria: " + servico.category;

    const descricao = document.createElement("p");
    descricao.textContent = servico.description || "Sem descrição.";

    const preco = document.createElement("p");
    preco.textContent =
      "Preço: R$ " + Number(servico.price).toFixed(2).replace(".", ",");

    const duracao = document.createElement("p");
    duracao.textContent =
      "Duração estimada: " +
      (servico.duration_minutes >= 60
        ? servico.duration_minutes / 60 + " hora(s)"
        : servico.duration_minutes + " minutos");

    const botaoPerfil = document.createElement("button");
    botaoPerfil.textContent = "Ver perfil profissional";
    botaoPerfil.classList.add("btn-secondary");

    botaoPerfil.addEventListener("click", () => {
      carregarPerfilPublico(servico.professional_id);
    });

    const botaoAgendar = document.createElement("button");
    botaoAgendar.textContent = "Solicitar agendamento";
    botaoAgendar.classList.add("btn-primary");

    botaoAgendar.addEventListener("click", () => {
      abrirAgendamento(servico);
    });

    card.appendChild(titulo);
    card.appendChild(profissional);
    card.appendChild(categoria);
    card.appendChild(descricao);
    card.appendChild(preco);
    const botaoFavorito = document.createElement("button");
    botaoFavorito.classList.add("btn-secondary");
    botaoFavorito.textContent = favoritosIds.has(
      Number(servico.professional_id),
    )
      ? "Remover dos favoritos"
      : "Adicionar aos favoritos";
    botaoFavorito.addEventListener("click", async () => {
      await alternarFavorito(Number(servico.professional_id));
      botaoFavorito.textContent = favoritosIds.has(
        Number(servico.professional_id),
      )
        ? "Remover dos favoritos"
        : "Adicionar aos favoritos";
    });

    card.appendChild(botaoPerfil);
    card.appendChild(botaoAgendar);
    card.appendChild(botaoFavorito);
    card.appendChild(duracao);

    listaCatalogo.appendChild(card);
  });
}

pesquisaServico.addEventListener("input", carregarCatalogoFiltrado);
filtroCategoria.addEventListener("change", carregarCatalogoFiltrado);

let servicosCatalogo = [];

async function carregarCatalogoFiltrado() {
  if (servicosCatalogo.length === 0) {
    try {
      const resposta = await fetch("/api/services/catalogo");
      const resultado = await resposta.json();
      servicosCatalogo = resultado.servicos || [];
    } catch (error) {
      console.error("Erro ao buscar serviços:", error);
      return;
    }
  }

  exibirCatalogo(servicosCatalogo);
}

const areaAgendamento = document.getElementById("area-agendamento");
const formAgendamento = document.getElementById("form-agendamento");
const servicoAgendamento = document.getElementById("servico-agendamento");
const dataAgendamento = document.getElementById("data-agendamento");
const observacoesAgendamento = document.getElementById(
  "observacoes-agendamento",
);
const btnCancelarAgendamento = document.getElementById(
  "btn-cancelar-agendamento",
);
const horariosDisponiveis = document.getElementById("horarios-disponiveis");
const horarioSelecionado = document.getElementById("horario-selecionado");

let servicoSelecionado = null;

function formatarDuracao(minutos) {
  if (minutos < 60) {
    return minutos + " minutos";
  }

  const horas = Math.floor(minutos / 60);
  const restante = minutos % 60;

  return horas + "h" + (restante > 0 ? " " + restante + "min" : "");
}

function abrirAgendamento(servico) {
  servicoSelecionado = servico;

  servicoAgendamento.textContent =
    "Serviço: " +
    servico.title +
    " | Profissional: " +
    servico.professional +
    " | Duração estimada: " +
    formatarDuracao(Number(servico.duration_minutes));

  const agora = new Date();
  const hoje = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  dataAgendamento.min = hoje;
  dataAgendamento.value = "";
  horarioSelecionado.value = "";

  horariosDisponiveis.innerHTML =
    "<p>Selecione uma data para consultar os horários.</p>";

  abrirAreaUnica(areaAgendamento);
}

function converterHoraParaMinutos(hora) {
  const partes = hora.slice(0, 5).split(":");

  return Number(partes[0]) * 60 + Number(partes[1]);
}

function criarBotaoHorario(hora) {
  const botao = document.createElement("button");

  botao.type = "button";
  botao.textContent = hora;
  botao.classList.add("btn-secondary");

  botao.addEventListener("click", () => {
    horarioSelecionado.value = hora;

    horariosDisponiveis.querySelectorAll("button").forEach((item) => {
      item.classList.remove("btn-primary");
      item.classList.add("btn-secondary");
    });

    botao.classList.remove("btn-secondary");
    botao.classList.add("btn-primary");
  });

  horariosDisponiveis.appendChild(botao);
}

async function carregarHorariosDisponiveis() {
  horarioSelecionado.value = "";

  if (!servicoSelecionado || !dataAgendamento.value) {
    return;
  }

  horariosDisponiveis.textContent = "Consultando horários...";

  try {
    const resposta = await fetch(
      `/api/availability/publico/${servicoSelecionado.professional_id}?data=${dataAgendamento.value}`,
    );

    const resultado = await resposta.json();

    if (!resposta.ok) {
      horariosDisponiveis.textContent = resultado.mensagem;
      return;
    }

    horariosDisponiveis.innerHTML = "";

    const duracao = Number(servicoSelecionado.duration_minutes);
    const agora = new Date();

    const hojeLocal = new Date(
      agora.getTime() - agora.getTimezoneOffset() * 60000,
    )
      .toISOString()
      .slice(0, 10);

    const minutosAgora = agora.getHours() * 60 + agora.getMinutes();

    resultado.horarios.forEach((periodo) => {
      const inicioPeriodo = converterHoraParaMinutos(periodo.start_time);
      const fimPeriodo = converterHoraParaMinutos(periodo.end_time);

      for (
        let inicio = inicioPeriodo;
        inicio + duracao <= fimPeriodo;
        inicio += 15
      ) {
        const fim = inicio + duracao;

        if (dataAgendamento.value === hojeLocal && inicio <= minutosAgora) {
          continue;
        }

        const conflito = resultado.ocupados.some((ocupado) => {
          const inicioOcupado = converterHoraParaMinutos(ocupado.start_time);

          const fimOcupado = inicioOcupado + Number(ocupado.duration_minutes);

          return inicio < fimOcupado && fim > inicioOcupado;
        });

        if (!conflito) {
          const horas = String(Math.floor(inicio / 60)).padStart(2, "0");
          const minutos = String(inicio % 60).padStart(2, "0");

          criarBotaoHorario(horas + ":" + minutos);
        }
      }
    });

    if (horariosDisponiveis.children.length === 0) {
      horariosDisponiveis.textContent =
        "Não existem horários disponíveis para esse serviço nesta data.";
    }
  } catch (error) {
    console.error("Erro ao consultar horários:", error);

    horariosDisponiveis.textContent =
      "Não foi possível consultar os horários disponíveis.";
  }
}

dataAgendamento.addEventListener("change", carregarHorariosDisponiveis);

btnCancelarAgendamento.addEventListener("click", () => {
  abrirAreaUnica(areaCatalogo);

  formAgendamento.reset();
  horariosDisponiveis.innerHTML = "";
  servicoSelecionado = null;
});

formAgendamento.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!servicoSelecionado) {
    alert("Selecione um serviço.");
    return;
  }

  if (!horarioSelecionado.value) {
    alert("Selecione um horário disponível.");
    return;
  }

  const dados = {
    service_id: servicoSelecionado.id,
    scheduled_at: dataAgendamento.value + "T" + horarioSelecionado.value,
    notes: observacoesAgendamento.value,
  };

  try {
    const resposta = await fetch("/api/appointments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify(dados),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      await carregarHorariosDisponiveis();
      return;
    }

    alert(resultado.mensagem);

    formAgendamento.reset();
    areaAgendamento.classList.add("hidden");
    areaCatalogo.classList.remove("hidden");
    servicoSelecionado = null;
  } catch (error) {
    console.error("Erro ao solicitar agendamento:", error);
    alert("Não foi possível enviar a solicitação.");
  }
});

const btnAgendamentosProfissional = document.getElementById(
  "btn-agendamentos-profissional",
);
const areaAgendamentosProfissional = document.getElementById(
  "area-agendamentos-profissional",
);
const listaAgendamentosProfissional = document.getElementById(
  "lista-agendamentos-profissional",
);

btnAgendamentosProfissional.addEventListener("click", () => {
  if (abrirAreaUnica(areaAgendamentosProfissional)) {
    carregarAgendamentosProfissional();
  }
});

async function carregarAgendamentosProfissional() {
  try {
    const resposta = await fetch("/api/appointments/profissional", {
      credentials: "same-origin",
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      listaAgendamentosProfissional.textContent = resultado.mensagem;
      return;
    }

    exibirAgendamentosProfissional(resultado.agendamentos);
  } catch (error) {
    console.error("Erro ao carregar agendamentos:", error);
    listaAgendamentosProfissional.textContent =
      "Não foi possível carregar os agendamentos.";
  }
}

function traduzirStatusAgendamento(status) {
  const nomes = {
    pendente: "Aguardando resposta do profissional",
    confirmado: "Agendado e confirmado",
    aguardando_confirmacao: "Aguardando sua confirmação",
    em_revisao: "Aguardando ajuste do profissional",
    concluido: "Concluído",
    cancelado: "Cancelado",
  };
  return nomes[status] || status;
}

function exibirAgendamentosProfissional(agendamentos) {
  listaAgendamentosProfissional.innerHTML = "";

  if (agendamentos.length === 0) {
    listaAgendamentosProfissional.textContent =
      "Você ainda não recebeu solicitações.";
    return;
  }

  agendamentos.forEach((agendamento) => {
    const card = document.createElement("div");
    card.classList.add("dashboard-card");

    const cliente = document.createElement("h3");
    cliente.textContent = "Cliente: " + agendamento.cliente;

    const servico = document.createElement("p");
    servico.textContent = "Serviço: " + agendamento.servico;

    const telefone = document.createElement("p");
    telefone.textContent =
      "Telefone: " + (agendamento.telefone || "Não informado");

    const data = document.createElement("p");
    data.textContent =
      "Data: " + new Date(agendamento.scheduled_at).toLocaleString("pt-BR");

    const preco = document.createElement("p");
    preco.textContent =
      "Preço: R$ " + Number(agendamento.preco).toFixed(2).replace(".", ",");

    const observacoes = document.createElement("p");
    observacoes.textContent =
      "Observações: " + (agendamento.notes || "Nenhuma");

    const status = document.createElement("p");
    status.textContent =
      "Status: " + traduzirStatusAgendamento(agendamento.status);

    card.appendChild(cliente);
    card.appendChild(servico);
    card.appendChild(telefone);
    card.appendChild(data);
    card.appendChild(preco);
    card.appendChild(observacoes);
    card.appendChild(status);

    if (agendamento.status === "pendente") {
      const btnConfirmar = document.createElement("button");
      btnConfirmar.textContent = "Confirmar";
      btnConfirmar.classList.add("btn-primary");
      btnConfirmar.addEventListener("click", () => {
        atualizarStatusAgendamento(agendamento.id, "confirmado");
      });

      const btnCancelar = document.createElement("button");
      btnCancelar.textContent = "Cancelar";
      btnCancelar.classList.add("btn-secondary");
      btnCancelar.addEventListener("click", () => {
        atualizarStatusAgendamento(agendamento.id, "cancelado");
      });

      card.appendChild(btnConfirmar);
      card.appendChild(btnCancelar);
    }

    if (
      agendamento.status === "confirmado" ||
      agendamento.status === "em_revisao"
    ) {
      if (agendamento.status === "em_revisao" && agendamento.retorno_cliente) {
        const retorno = document.createElement("p");
        retorno.textContent =
          "Retorno do cliente: " + agendamento.retorno_cliente;
        card.appendChild(retorno);
      }

      adicionarFormularioComprovacao(card, agendamento.id);
    }

    if (agendamento.status === "aguardando_confirmacao") {
      const aviso = document.createElement("p");
      aviso.textContent = "Foto enviada. Aguardando confirmação do cliente.";
      card.appendChild(aviso);
    }

    listaAgendamentosProfissional.appendChild(card);
  });
}

async function atualizarStatusAgendamento(id, status) {
  const acoes = {
    confirmado: "confirmar",
    cancelado: "cancelar",
  };

  const acao = acoes[status];

  if (!confirm("Deseja realmente " + acao + " este agendamento?")) {
    return;
  }

  try {
    const resposta = await fetch(`/api/appointments/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify({ status }),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    alert(resultado.mensagem);
    carregarAgendamentosProfissional();
  } catch (error) {
    console.error("Erro ao atualizar agendamento:", error);
    alert("Não foi possível atualizar o agendamento.");
  }
}

const btnMeusAgendamentos = document.getElementById("btn-meus-agendamentos");
const areaMeusAgendamentos = document.getElementById("area-meus-agendamentos");
const listaMeusAgendamentos = document.getElementById(
  "lista-meus-agendamentos",
);

btnMeusAgendamentos.addEventListener("click", () => {
  if (abrirAreaUnica(areaMeusAgendamentos)) {
    carregarMeusAgendamentos();
  }
});

async function carregarMeusAgendamentos() {
  try {
    const resposta = await fetch("/api/appointments/cliente", {
      credentials: "same-origin",
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      listaMeusAgendamentos.textContent = resultado.mensagem;
      return;
    }

    exibirMeusAgendamentos(resultado.agendamentos);
  } catch (error) {
    console.error("Erro ao carregar agendamentos:", error);
    listaMeusAgendamentos.textContent =
      "Não foi possível carregar seus agendamentos.";
  }
}

function exibirMeusAgendamentos(agendamentos) {
  listaMeusAgendamentos.innerHTML = "";

  if (agendamentos.length === 0) {
    listaMeusAgendamentos.textContent = "Você ainda não possui agendamentos.";
    return;
  }

  agendamentos.forEach((agendamento) => {
    const card = document.createElement("div");
    card.classList.add("dashboard-card");

    const servico = document.createElement("h3");
    servico.textContent = agendamento.servico;

    const profissional = document.createElement("p");
    profissional.textContent = "Profissional: " + agendamento.profissional;

    const data = document.createElement("p");
    data.textContent =
      "Data: " + new Date(agendamento.scheduled_at).toLocaleString("pt-BR");

    const preco = document.createElement("p");
    preco.textContent =
      "Preço: R$ " + Number(agendamento.preco).toFixed(2).replace(".", ",");

    const observacoes = document.createElement("p");
    observacoes.textContent =
      "Observações: " + (agendamento.notes || "Nenhuma");

    const status = document.createElement("p");
    status.textContent =
      "Status: " + traduzirStatusAgendamento(agendamento.status);

    card.appendChild(servico);
    card.appendChild(profissional);
    card.appendChild(data);
    card.appendChild(preco);
    card.appendChild(observacoes);
    card.appendChild(status);

    listaMeusAgendamentos.appendChild(card);
  });
}

const btnAvaliarServicos = document.getElementById("btn-avaliar-servicos");
const areaAvaliarServicos = document.getElementById("area-avaliar-servicos");
const listaServicosAvaliacao = document.getElementById(
  "lista-servicos-avaliacao",
);

btnAvaliarServicos.addEventListener("click", () => {
  if (abrirAreaUnica(areaAvaliarServicos)) {
    carregarServicosAvaliacao();
  }
});

async function carregarServicosAvaliacao() {
  try {
    const resposta = await fetch("/api/reviews/pendentes", {
      credentials: "same-origin",
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      listaServicosAvaliacao.textContent = resultado.mensagem;
      return;
    }

    exibirServicosAvaliacao(resultado.agendamentos);
  } catch (error) {
    console.error("Erro ao carregar serviços para avaliação:", error);
    listaServicosAvaliacao.textContent =
      "Não foi possível carregar os serviços.";
  }
}

function exibirServicosAvaliacao(agendamentos) {
  listaServicosAvaliacao.innerHTML = "";

  if (agendamentos.length === 0) {
    listaServicosAvaliacao.textContent =
      "Não há serviços concluídos aguardando avaliação.";
    return;
  }

  agendamentos.forEach((agendamento) => {
    const card = document.createElement("div");
    card.classList.add("dashboard-card");

    const titulo = document.createElement("h3");
    titulo.textContent = agendamento.servico;

    const profissional = document.createElement("p");
    profissional.textContent = "Profissional: " + agendamento.profissional;

    const data = document.createElement("p");
    data.textContent =
      "Data: " + new Date(agendamento.scheduled_at).toLocaleString("pt-BR");

    const labelNota = document.createElement("label");
    labelNota.textContent = "Nota";

    const selectNota = document.createElement("select");
    selectNota.required = true;

    const opcaoInicial = document.createElement("option");
    opcaoInicial.value = "";
    opcaoInicial.textContent = "Selecione uma nota";
    selectNota.appendChild(opcaoInicial);

    for (let nota = 1; nota <= 5; nota++) {
      const opcao = document.createElement("option");
      opcao.value = nota;
      opcao.textContent = nota + " estrela(s)";
      selectNota.appendChild(opcao);
    }

    const labelComentario = document.createElement("label");
    labelComentario.textContent = "Comentário";

    const comentario = document.createElement("textarea");
    comentario.placeholder = "Conte como foi sua experiência...";

    const btnEnviar = document.createElement("button");
    btnEnviar.textContent = "Enviar avaliação";
    btnEnviar.classList.add("btn-primary");

    btnEnviar.addEventListener("click", () => {
      enviarAvaliacao(
        agendamento.appointment_id,
        selectNota.value,
        comentario.value,
      );
    });

    card.appendChild(titulo);
    card.appendChild(profissional);
    card.appendChild(data);
    card.appendChild(labelNota);
    card.appendChild(selectNota);
    card.appendChild(labelComentario);
    card.appendChild(comentario);
    card.appendChild(btnEnviar);

    listaServicosAvaliacao.appendChild(card);
  });
}

async function enviarAvaliacao(appointmentId, rating, comment) {
  if (!rating) {
    alert("Selecione uma nota antes de enviar.");
    return;
  }

  try {
    const resposta = await fetch("/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify({
        appointment_id: appointmentId,
        rating: Number(rating),
        comment,
      }),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    alert(resultado.mensagem);
    carregarServicosAvaliacao();
  } catch (error) {
    console.error("Erro ao enviar avaliação:", error);
    alert("Não foi possível enviar sua avaliação.");
  }
}

const btnAvaliacoesProfissional = document.getElementById(
  "btn-avaliacoes-profissional",
);
const areaAvaliacoesProfissional = document.getElementById(
  "area-avaliacoes-profissional",
);
const listaAvaliacoesProfissional = document.getElementById(
  "lista-avaliacoes-profissional",
);

btnAvaliacoesProfissional.addEventListener("click", () => {
  if (abrirAreaUnica(areaAvaliacoesProfissional)) {
    carregarAvaliacoesProfissional();
  }
});

async function carregarAvaliacoesProfissional() {
  try {
    const resposta = await fetch("/api/reviews/profissional", {
      credentials: "same-origin",
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      listaAvaliacoesProfissional.textContent = resultado.mensagem;
      return;
    }

    exibirAvaliacoesProfissional(resultado.avaliacoes);
  } catch (error) {
    console.error("Erro ao carregar avaliações:", error);
    listaAvaliacoesProfissional.textContent =
      "Não foi possível carregar as avaliações.";
  }
}

function exibirAvaliacoesProfissional(avaliacoes) {
  listaAvaliacoesProfissional.innerHTML = "";

  if (avaliacoes.length === 0) {
    listaAvaliacoesProfissional.textContent =
      "Você ainda não recebeu avaliações.";
    return;
  }

  avaliacoes.forEach((avaliacao) => {
    const card = document.createElement("div");
    card.classList.add("dashboard-card");

    const servico = document.createElement("h3");
    servico.textContent = avaliacao.servico;

    const cliente = document.createElement("p");
    cliente.textContent = "Cliente: " + avaliacao.cliente;

    const nota = document.createElement("p");
    nota.textContent =
      "Nota: " +
      "★".repeat(avaliacao.rating) +
      "☆".repeat(5 - avaliacao.rating);

    const comentario = document.createElement("p");
    comentario.textContent =
      "Comentário: " + (avaliacao.comment || "Sem comentário.");

    const data = document.createElement("p");
    data.textContent =
      "Data: " + new Date(avaliacao.created_at).toLocaleDateString("pt-BR");

    card.appendChild(servico);
    card.appendChild(cliente);
    card.appendChild(nota);
    card.appendChild(comentario);
    card.appendChild(data);

    listaAvaliacoesProfissional.appendChild(card);
  });
}

const btnPagamentosCliente = document.getElementById("btn-pagamentos-cliente");
const areaPagamentosCliente = document.getElementById(
  "area-pagamentos-cliente",
);
const listaPagamentosPendentes = document.getElementById(
  "lista-pagamentos-pendentes",
);
const historicoPagamentosCliente = document.getElementById(
  "historico-pagamentos-cliente",
);

btnPagamentosCliente.addEventListener("click", () => {
  if (abrirAreaUnica(areaPagamentosCliente)) {
    carregarPagamentosCliente();
  }
});

async function carregarPagamentosCliente() {
  listaPagamentosPendentes.innerHTML = "";
  historicoPagamentosCliente.innerHTML = "";
  try {
    const respostaPendentes = await fetch("/api/payments/pendentes", {
      credentials: "same-origin",
    });

    const resultadoPendentes = await respostaPendentes.json();

    if (!respostaPendentes.ok) {
      listaPagamentosPendentes.textContent = resultadoPendentes.mensagem;
      return;
    }

    exibirPagamentosPendentes(resultadoPendentes.pagamentos);

    const respostaHistorico = await fetch("/api/payments/cliente", {
      credentials: "same-origin",
    });

    const resultadoHistorico = await respostaHistorico.json();

    if (!respostaHistorico.ok) {
      historicoPagamentosCliente.textContent = resultadoHistorico.mensagem;
      return;
    }

    exibirHistoricoPagamentosCliente(resultadoHistorico.pagamentos);
  } catch (error) {
    console.error("Erro ao carregar pagamentos:", error);
    listaPagamentosPendentes.textContent =
      "Não foi possível carregar os pagamentos.";
  }
}

function exibirPagamentosPendentes(pagamentos) {
  listaPagamentosPendentes.innerHTML = "";

  if (pagamentos.length === 0) {
    listaPagamentosPendentes.textContent =
      "Não existem serviços aguardando pagamento.";
    return;
  }

  pagamentos.forEach((pagamento) => {
    const card = document.createElement("div");
    card.classList.add("dashboard-card");

    const servico = document.createElement("h3");
    servico.textContent = pagamento.servico;

    const profissional = document.createElement("p");
    profissional.textContent = "Profissional: " + pagamento.profissional;

    const valor = document.createElement("p");
    valor.textContent =
      "Valor: R$ " + Number(pagamento.valor).toFixed(2).replace(".", ",");

    const data = document.createElement("p");
    data.textContent =
      "Data: " + new Date(pagamento.scheduled_at).toLocaleString("pt-BR");

    const labelMetodo = document.createElement("label");
    labelMetodo.textContent = "Forma de pagamento";

    const selectMetodo = document.createElement("select");

    const opcaoInicial = document.createElement("option");
    opcaoInicial.value = "";
    opcaoInicial.textContent = "Selecione";
    selectMetodo.appendChild(opcaoInicial);

    const opcaoPix = document.createElement("option");
    opcaoPix.value = "pix";
    opcaoPix.textContent = "PIX";
    selectMetodo.appendChild(opcaoPix);

    const opcaoCartao = document.createElement("option");
    opcaoCartao.value = "cartao";
    opcaoCartao.textContent = "Cartão";
    selectMetodo.appendChild(opcaoCartao);

    const btnPagar = document.createElement("button");
    btnPagar.textContent = "Confirmar pagamento";
    btnPagar.classList.add("btn-primary");

    btnPagar.addEventListener("click", () => {
      realizarPagamento(pagamento.appointment_id, selectMetodo.value);
    });

    card.appendChild(servico);
    card.appendChild(profissional);
    card.appendChild(valor);
    card.appendChild(data);
    card.appendChild(labelMetodo);
    card.appendChild(selectMetodo);
    card.appendChild(btnPagar);

    listaPagamentosPendentes.appendChild(card);
  });
}

async function realizarPagamento(appointmentId, method) {
  if (!method) {
    alert("Selecione uma forma de pagamento.");
    return;
  }

  const confirmado = confirm("Deseja confirmar o pagamento simulado?");

  if (!confirmado) {
    return;
  }

  try {
    const resposta = await fetch("/api/payments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify({
        appointment_id: appointmentId,
        method,
      }),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    alert(resultado.mensagem);
    carregarPagamentosCliente();
  } catch (error) {
    console.error("Erro ao realizar pagamento:", error);
    alert("Não foi possível realizar o pagamento.");
  }
}

function exibirHistoricoPagamentosCliente(pagamentos) {
  historicoPagamentosCliente.innerHTML = "";

  if (pagamentos.length === 0) {
    historicoPagamentosCliente.textContent =
      "Você ainda não possui pagamentos registrados.";
    return;
  }

  pagamentos.forEach((pagamento) => {
    const card = document.createElement("div");
    card.classList.add("dashboard-card");

    const servico = document.createElement("h3");
    servico.textContent = pagamento.servico;

    const profissional = document.createElement("p");
    profissional.textContent = "Profissional: " + pagamento.profissional;

    const valor = document.createElement("p");
    valor.textContent =
      "Valor: R$ " + Number(pagamento.amount).toFixed(2).replace(".", ",");

    const metodo = document.createElement("p");
    metodo.textContent =
      "Forma de pagamento: " + pagamento.method.toUpperCase();

    const status = document.createElement("p");
    status.textContent = "Status: " + pagamento.status;

    const data = document.createElement("p");
    data.textContent =
      "Data: " + new Date(pagamento.created_at).toLocaleString("pt-BR");

    card.appendChild(servico);
    card.appendChild(profissional);
    card.appendChild(valor);
    card.appendChild(metodo);
    card.appendChild(status);
    card.appendChild(data);

    historicoPagamentosCliente.appendChild(card);
  });
}

const btnPagamentosProfissional = document.getElementById(
  "btn-pagamentos-profissional",
);
const areaPagamentosProfissional = document.getElementById(
  "area-pagamentos-profissional",
);
const listaPagamentosProfissional = document.getElementById(
  "lista-pagamentos-profissional",
);

btnPagamentosProfissional.addEventListener("click", () => {
  if (abrirAreaUnica(areaPagamentosProfissional)) {
    carregarPagamentosProfissional();
  }
});

async function carregarPagamentosProfissional() {
  try {
    const resposta = await fetch("/api/payments/profissional", {
      credentials: "same-origin",
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      listaPagamentosProfissional.textContent = resultado.mensagem;
      return;
    }

    exibirPagamentosProfissional(resultado.pagamentos);
  } catch (error) {
    console.error("Erro ao carregar pagamentos recebidos:", error);
    listaPagamentosProfissional.textContent =
      "Não foi possível carregar os pagamentos.";
  }
}

function exibirPagamentosProfissional(pagamentos) {
  listaPagamentosProfissional.innerHTML = "";

  if (pagamentos.length === 0) {
    listaPagamentosProfissional.textContent =
      "Você ainda não possui pagamentos registrados.";
    return;
  }

  pagamentos.forEach((pagamento) => {
    const card = document.createElement("div");
    card.classList.add("dashboard-card");

    const servico = document.createElement("h3");
    servico.textContent = pagamento.servico;

    const cliente = document.createElement("p");
    cliente.textContent = "Cliente: " + pagamento.cliente;

    const valor = document.createElement("p");
    valor.textContent =
      "Valor: R$ " + Number(pagamento.amount).toFixed(2).replace(".", ",");

    const metodo = document.createElement("p");
    metodo.textContent =
      "Forma de pagamento: " + pagamento.method.toUpperCase();

    const status = document.createElement("p");
    status.textContent = "Status: " + pagamento.status;

    const data = document.createElement("p");
    data.textContent =
      "Data: " + new Date(pagamento.created_at).toLocaleString("pt-BR");

    card.appendChild(servico);
    card.appendChild(cliente);
    card.appendChild(valor);
    card.appendChild(metodo);
    card.appendChild(status);
    card.appendChild(data);

    listaPagamentosProfissional.appendChild(card);
  });
}

const btnEditarPerfil = document.getElementById("btn-editar-perfil");
const areaEditarPerfil = document.getElementById("area-editar-perfil");
const formEditarPerfil = document.getElementById("form-editar-perfil");

btnEditarPerfil.addEventListener("click", () => {
  if (abrirAreaUnica(areaEditarPerfil)) {
    carregarPerfil();
  }
});

async function carregarPerfil() {
  try {
    const resposta = await fetch("/api/profile/profissional", {
      credentials: "same-origin",
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    const perfil = resultado.perfil;

    document.getElementById("perfil-nome").value = perfil.name || "";
    document.getElementById("perfil-telefone").value = perfil.phone || "";
    document.getElementById("perfil-cidade").value = perfil.city || "";
    document.getElementById("perfil-descricao").value =
      perfil.description || "";
    document.getElementById("perfil-experiencia").value =
      perfil.experience_years ?? 0;
    document.getElementById("perfil-portfolio").value =
      perfil.portfolio_url || "";
  } catch (error) {
    console.error("Erro ao carregar perfil:", error);
    alert("Não foi possível carregar seu perfil.");
  }
}

formEditarPerfil.addEventListener("submit", async (event) => {
  event.preventDefault();

  const dados = {
    phone: document.getElementById("perfil-telefone").value,
    city: document.getElementById("perfil-cidade").value,
    description: document.getElementById("perfil-descricao").value,
    experience_years: document.getElementById("perfil-experiencia").value,
    portfolio_url: document.getElementById("perfil-portfolio").value,
  };

  try {
    const resposta = await fetch("/api/profile/profissional", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify(dados),
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    alert(resultado.mensagem);

    document.getElementById("nome-profissional").textContent = dados.name;

    abrirAreaUnica(areaEditarPerfil);
  } catch (error) {
    console.error("Erro ao salvar perfil:", error);
    alert("Não foi possível salvar as alterações.");
  }
});

const areaPerfilPublico = document.getElementById("area-perfil-publico");
const conteudoPerfilPublico = document.getElementById(
  "conteudo-perfil-publico",
);
const btnFecharPerfilPublico = document.getElementById(
  "btn-fechar-perfil-publico",
);

async function carregarPerfilPublico(id) {
  try {
    const resposta = await fetch(`/api/profile/publico/${id}`);
    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    exibirPerfilPublico(resultado.perfil);

    abrirAreaUnica(areaPerfilPublico);
  } catch (error) {
    console.error("Erro ao carregar perfil público:", error);
    alert("Não foi possível carregar o perfil profissional.");
  }
}

function exibirPerfilPublico(perfil) {
  conteudoPerfilPublico.innerHTML = "";

  const nome = document.createElement("h3");
  nome.textContent = perfil.name;

  const cidade = document.createElement("p");
  cidade.textContent = "Cidade: " + (perfil.city || "Não informada");

  const descricao = document.createElement("p");
  descricao.textContent = "Sobre: " + (perfil.description || "Sem descrição.");

  const experiencia = document.createElement("p");
  experiencia.textContent =
    "Experiência: " + (perfil.experience_years ?? 0) + " ano(s)";

  conteudoPerfilPublico.appendChild(nome);
  conteudoPerfilPublico.appendChild(cidade);
  conteudoPerfilPublico.appendChild(descricao);
  conteudoPerfilPublico.appendChild(experiencia);

  if (perfil.portfolio_url) {
    const portfolio = document.createElement("a");
    portfolio.href = perfil.portfolio_url;
    portfolio.textContent = "Ver portfólio";
    portfolio.target = "_blank";
    portfolio.rel = "noopener noreferrer";

    conteudoPerfilPublico.appendChild(portfolio);
  }
}

btnFecharPerfilPublico.addEventListener("click", () => {
  abrirAreaUnica(areaCatalogo);
});

const listaHorariosDisponibilidade = document.getElementById(
  "lista-horarios-disponibilidade",
);

const btnSalvarDisponibilidade = document.getElementById(
  "btn-salvar-disponibilidade",
);

const mensagemDisponibilidade = document.getElementById(
  "mensagem-disponibilidade",
);

const btnToggleDisponibilidade = document.getElementById(
  "btn-toggle-disponibilidade",
);

const conteudoDisponibilidade = document.getElementById(
  "conteudo-disponibilidade",
);

btnToggleDisponibilidade.addEventListener("click", () => {
  const abriu = abrirAreaUnica(conteudoDisponibilidade);
  const texto = document.getElementById("texto-toggle-disponibilidade");

  if (texto) {
    texto.textContent = abriu ? "Fechar horários" : "Configurar horários";
  }
});

const diasSemana = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

async function carregarDisponibilidade() {
  try {
    const resposta = await fetch("/api/availability/profissional");
    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(resultado.mensagem);
    }

    listaHorariosDisponibilidade.innerHTML = "";

    diasSemana.forEach((dia, indice) => {
      const horariosDia = resultado.horarios.filter(
        (horario) => horario.weekday === indice,
      );

      const grupo = document.createElement("div");
      grupo.classList.add("grupo-disponibilidade");

      const titulo = document.createElement("h3");
      titulo.textContent = dia;

      grupo.appendChild(titulo);

      horariosDia.forEach((horario) => {
        adicionarHorarioNaTela(
          grupo,
          horario.start_time,
          horario.end_time,
          horario.active,
          horario.id,
        );
      });

      const botaoAdicionar = document.createElement("button");
      botaoAdicionar.type = "button";
      botaoAdicionar.textContent = "Adicionar horário";
      botaoAdicionar.classList.add("btn-secondary");

      botaoAdicionar.addEventListener("click", () => {
        adicionarHorarioNaTela(grupo, "08:00", "17:00", true);
      });

      grupo.appendChild(botaoAdicionar);
      listaHorariosDisponibilidade.appendChild(grupo);
    });
  } catch (error) {
    console.error("Erro ao carregar disponibilidade:", error);
    mensagemDisponibilidade.textContent =
      "Não foi possível carregar os horários.";
  }
}

function adicionarHorarioNaTela(grupo, inicio, fim, ativo) {
  const linha = document.createElement("div");
  linha.classList.add("linha-horario");

  const campoInicio = document.createElement("input");
  campoInicio.type = "time";
  campoInicio.value = inicio;

  const campoFim = document.createElement("input");
  campoFim.type = "time";
  campoFim.value = fim;

  const campoAtivo = document.createElement("input");
  campoAtivo.type = "checkbox";
  campoAtivo.checked = ativo;

  const textoAtivo = document.createElement("label");
  textoAtivo.textContent = "Disponível";
  textoAtivo.appendChild(campoAtivo);

  const botaoRemover = document.createElement("button");
  botaoRemover.type = "button";
  botaoRemover.textContent = "Remover";
  botaoRemover.classList.add("btn-secondary");

  botaoRemover.addEventListener("click", () => {
    linha.remove();
  });

  linha.appendChild(campoInicio);
  linha.appendChild(campoFim);
  linha.appendChild(textoAtivo);
  linha.appendChild(botaoRemover);

  linha.dataset.inicio = campoInicio.value;

  grupo.appendChild(linha);
}

async function salvarDisponibilidade() {
  const horarios = [];

  const grupos = listaHorariosDisponibilidade.querySelectorAll(
    ".grupo-disponibilidade",
  );

  grupos.forEach((grupo, indice) => {
    const linhas = grupo.querySelectorAll(".linha-horario");

    linhas.forEach((linha) => {
      const campos = linha.querySelectorAll("input");

      horarios.push({
        weekday: indice,
        start_time: campos[0].value.substring(0, 5),
        end_time: campos[1].value.substring(0, 5),
        active: campos[2].checked,
      });
    });
  });

  try {
    const resposta = await fetch("/api/availability/profissional", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ horarios }),
    });

    const resultado = await resposta.json();

    mensagemDisponibilidade.textContent = resultado.mensagem;

    if (!resposta.ok) {
      return;
    }

    await carregarDisponibilidade();
  } catch (error) {
    console.error("Erro ao salvar disponibilidade:", error);
    mensagemDisponibilidade.textContent =
      "Não foi possível salvar os horários.";
  }
}

if (btnSalvarDisponibilidade) {
  btnSalvarDisponibilidade.addEventListener("click", salvarDisponibilidade);
}

let favoritosIds = new Set();

async function carregarIdsFavoritos() {
  try {
    const resposta = await fetch("/api/favorites", {
      credentials: "same-origin",
    });
    if (!resposta.ok) return;
    const resultado = await resposta.json();
    favoritosIds = new Set(
      (resultado.favoritos || []).map((item) => Number(item.id)),
    );
  } catch (error) {
    console.error("Erro ao carregar os favoritos:", error);
  }
}

async function alternarFavorito(professionalId) {
  const estaFavoritado = favoritosIds.has(professionalId);
  try {
    const resposta = await fetch(`/api/favorites/${professionalId}`, {
      method: estaFavoritado ? "DELETE" : "POST",
      credentials: "same-origin",
    });
    const resultado = await resposta.json();
    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }

    if (estaFavoritado) {
      favoritosIds.delete(professionalId);
    } else {
      favoritosIds.add(professionalId);
    }

    if (!areaFavoritos.classList.contains("hidden")) {
      carregarFavoritos();
    }
  } catch (error) {
    console.error("Erro ao alterar favorito:", error);
    alert("Não foi possível atualizar seus favoritos.");
  }
}

const areaFavoritos = document.getElementById("area-favoritos");
const listaFavoritos = document.getElementById("lista-favoritos");
document.getElementById("btn-favoritos").addEventListener("click", async () => {
  if (abrirAreaUnica(areaFavoritos)) {
    await carregarIdsFavoritos();
    await carregarFavoritos();
  }
});

async function carregarFavoritos() {
  listaFavoritos.innerHTML = "";
  try {
    const resposta = await fetch("/api/favorites", {
      credentials: "same-origin",
    });
    const resultado = await resposta.json();
    if (!resposta.ok) {
      listaFavoritos.textContent = resultado.mensagem;
      return;
    }

    if (!resultado.favoritos.length) {
      listaFavoritos.textContent =
        "Você ainda não adicionou profissionais aos favoritos.";
      return;
    }

    resultado.favoritos.forEach((profissional) => {
      const card = document.createElement("div");
      card.classList.add("dashboard-card");
      const nome = document.createElement("h3");
      nome.textContent = profissional.name;
      const cidade = document.createElement("p");
      cidade.textContent = "Cidade: " + (profissional.city || "Não informada");
      const nota = document.createElement("p");
      nota.textContent = `Avaliação média: ${Number(profissional.average_rating).toFixed(1)} (${profissional.total_reviews} avaliações)`;
      const descricao = document.createElement("p");
      descricao.textContent =
        profissional.description || "Sem descrição profissional.";
      const perfil = document.createElement("button");
      perfil.classList.add("btn-secondary");
      perfil.textContent = "Ver perfil";
      perfil.addEventListener("click", () =>
        carregarPerfilPublico(profissional.id),
      );
      const remover = document.createElement("button");
      remover.classList.add("btn-primary");
      remover.textContent = "Remover dos favoritos";
      remover.addEventListener("click", async () => {
        await alternarFavorito(Number(profissional.id));
      });
      card.append(nome, cidade, nota, descricao, perfil, remover);
      listaFavoritos.appendChild(card);
    });

    await carregarIdsFavoritos();
  } catch (error) {
    console.error("Erro ao carregar favoritos:", error);
    listaFavoritos.textContent = "Não foi possível carregar seus favoritos.";
  }
}

const areaConfirmarServicos = document.getElementById(
  "area-confirmar-servicos",
);
const listaComprovacoes = document.getElementById("lista-comprovacoes");
document
  .getElementById("btn-confirmar-servicos")
  .addEventListener("click", () => {
    if (abrirAreaUnica(areaConfirmarServicos)) carregarComprovacoesPendentes();
  });

async function carregarComprovacoesPendentes() {
  listaComprovacoes.innerHTML = "";
  try {
    const resposta = await fetch("/api/proofs/pendentes/cliente", {
      credentials: "same-origin",
    });
    const resultado = await resposta.json();
    if (!resposta.ok) {
      listaComprovacoes.textContent = resultado.mensagem;
      return;
    }

    if (!resultado.comprovacoes.length) {
      listaComprovacoes.textContent =
        "Não existem serviços aguardando sua confirmação.";
      return;
    }

    resultado.comprovacoes.forEach((comprovacao) => {
      const card = document.createElement("div");
      card.classList.add("dashboard-card", "proof-card");
      const titulo = document.createElement("h3");
      titulo.textContent = comprovacao.servico;
      const profissional = document.createElement("p");
      profissional.textContent = "Profissional: " + comprovacao.profissional;
      const data = document.createElement("p");
      data.textContent =
        "Enviado em: " +
        new Date(comprovacao.submitted_at).toLocaleString("pt-BR");
      const foto = document.createElement("img");
      foto.classList.add("proof-image");
      foto.src = `/api/proofs/${comprovacao.proof_id}/foto`;
      foto.alt = "Foto de comprovação do serviço";
      const mensagem = document.createElement("p");
      mensagem.textContent =
        comprovacao.mensagem_profissional ||
        "O profissional não adicionou uma observação.";
      const confirmar = document.createElement("button");
      confirmar.classList.add("btn-primary");
      confirmar.textContent = "Confirmar realização";
      confirmar.addEventListener("click", () =>
        responderComprovacao(comprovacao.proof_id, "confirmado", ""),
      );
      const problema = document.createElement("button");
      problema.classList.add("btn-secondary");
      problema.textContent = "Informar um problema";
      problema.addEventListener("click", async () => {
        const texto = prompt(
          "Descreva o problema encontrado (mínimo de 5 caracteres):",
        );
        if (texto === null) return;
        await responderComprovacao(comprovacao.proof_id, "problema", texto);
      });
      card.append(
        titulo,
        profissional,
        data,
        foto,
        mensagem,
        confirmar,
        problema,
      );
      listaComprovacoes.appendChild(card);
    });
  } catch (error) {
    console.error("Erro ao carregar comprovações:", error);
    listaComprovacoes.textContent =
      "Não foi possível carregar as comprovações.";
  }
}

async function responderComprovacao(proofId, resposta, mensagem) {
  try {
    const requisicao = await fetch(`/api/proofs/${proofId}/resposta`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ resposta, mensagem }),
    });
    const resultado = await requisicao.json();
    if (!requisicao.ok) {
      alert(resultado.mensagem);
      return;
    }
    alert(resultado.mensagem);
    await carregarComprovacoesPendentes();
    await carregarServicosAvaliacao();
    atualizarContadorNotificacoes();
  } catch (error) {
    console.error("Erro ao responder comprovação:", error);
    alert("Não foi possível registrar sua resposta.");
  }
}

function adicionarFormularioComprovacao(card, appointmentId) {
  const formulario = document.createElement("div");
  formulario.classList.add("proof-form");
  const titulo = document.createElement("h4");
  titulo.textContent = "Comprovação da realização";
  const orientacao = document.createElement("p");
  orientacao.textContent =
    "Envie uma foto do resultado final (JPG, PNG ou WebP, até 4 MB).";
  const arquivo = document.createElement("input");
  arquivo.type = "file";
  arquivo.accept = "image/jpeg,image/png,image/webp";
  const mensagem = document.createElement("textarea");
  mensagem.maxLength = 500;
  mensagem.placeholder = "Observação para o cliente (opcional)";
  const enviar = document.createElement("button");
  enviar.type = "button";
  enviar.classList.add("btn-primary");
  enviar.textContent = "Enviar comprovação";
  enviar.addEventListener("click", async () => {
    if (!arquivo.files || !arquivo.files[0]) {
      alert("Selecione uma foto antes de enviar.");
      return;
    }
    const fotoSelecionada = arquivo.files[0];
    if (fotoSelecionada.size > 4 * 1024 * 1024) {
      alert("A foto deve ter no máximo 4 MB.");
      return;
    }
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(fotoSelecionada.type)
    ) {
      alert("Selecione uma imagem JPG, PNG ou WebP.");
      return;
    }

    const leitor = new FileReader();
    leitor.onload = async () => {
      try {
        const resposta = await fetch(`/api/proofs/${appointmentId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({
            foto: leitor.result,
            mensagem: mensagem.value,
          }),
        });
        const resultado = await resposta.json();
        if (!resposta.ok) {
          alert(resultado.mensagem);
          return;
        }
        alert(resultado.mensagem);
        carregarAgendamentosProfissional();
        atualizarContadorNotificacoes();
      } catch (error) {
        console.error("Erro ao enviar foto:", error);
        alert("Não foi possível enviar a comprovação.");
      }
    };
    leitor.onerror = () => alert("Não foi possível ler o arquivo selecionado.");
    leitor.readAsDataURL(fotoSelecionada);
  });
  formulario.append(titulo, orientacao, arquivo, mensagem, enviar);
  card.appendChild(formulario);
}

const areaNotificacoes = document.getElementById("area-notificacoes");
const listaNotificacoes = document.getElementById("lista-notificacoes");

document
  .getElementById("btn-notificacoes-cliente")
  ?.addEventListener("click", () => {
    if (abrirAreaUnica(areaNotificacoes)) carregarNotificacoes();
  });

document
  .getElementById("btn-notificacoes-profissional")
  ?.addEventListener("click", () => {
    if (abrirAreaUnica(areaNotificacoes)) carregarNotificacoes();
  });

async function atualizarContadorNotificacoes() {
  try {
    const resposta = await fetch("/api/notifications", {
      credentials: "same-origin",
    });
    if (!resposta.ok) return;
    const resultado = await resposta.json();
    const texto =
      resultado.naoLidas > 0
        ? `Ver notificações (${resultado.naoLidas})`
        : "Ver notificações";
const usuario = JSON.parse(sessionStorage.getItem("usuario") || "null");

const sinoId =
  usuario?.role === "profissional"
    ? "topbar-notificacoes-profissional"
    : usuario?.role === "admin"
      ? "topbar-notificacoes-admin"
      : "topbar-notificacoes-cliente";

const sino = document.getElementById(sinoId);

if (sino && sino.dataset.configurado !== "sim") {
  sino.dataset.configurado = "sim";

  sino.addEventListener("click", () => {
    if (abrirAreaUnica(areaNotificacoes)) {
      carregarNotificacoes();
    }
  });
}

document.querySelectorAll(".topbar-bell-dot").forEach((ponto) => {
  ponto.classList.toggle("has-notifications", resultado.naoLidas > 0);
});
} catch (error) {
    console.error("Erro ao atualizar contador de notificações:", error);
  }
}

async function carregarNotificacoes() {
  listaNotificacoes.innerHTML = "";
  try {
    const resposta = await fetch("/api/notifications", {
      credentials: "same-origin",
    });
    const resultado = await resposta.json();
    if (!resposta.ok) {
      listaNotificacoes.textContent = resultado.mensagem;
      return;
    }
    if (!resultado.notificacoes.length) {
      listaNotificacoes.textContent = "Você ainda não recebeu notificações.";
      return;
    }

    resultado.notificacoes.forEach((notificacao) => {
      const card = document.createElement("div");
      card.classList.add("notification-item");
      if (!notificacao.is_read) card.classList.add("notification-unread");
      const titulo = document.createElement("h3");
      titulo.textContent = notificacao.title;
      const mensagem = document.createElement("p");
      mensagem.textContent = notificacao.message;
      const data = document.createElement("small");
      data.textContent = new Date(notificacao.created_at).toLocaleString(
        "pt-BR",
      );
      card.append(titulo, mensagem, data);
      if (!notificacao.is_read) {
        const marcar = document.createElement("button");
        marcar.classList.add("btn-secondary");
        marcar.textContent = "Marcar como lida";
        marcar.addEventListener("click", async () => {
          await fetch(`/api/notifications/${notificacao.id}/lida`, {
            method: "PATCH",
            credentials: "same-origin",
          });
          carregarNotificacoes();
          atualizarContadorNotificacoes();
        });
        card.appendChild(marcar);
      }
      listaNotificacoes.appendChild(card);
    });
    atualizarContadorNotificacoes();
  } catch (error) {
    console.error("Erro ao carregar notificações:", error);
    listaNotificacoes.textContent =
      "Não foi possível carregar as notificações.";
  }
}

document
  .getElementById("btn-ler-todas-notificacoes")
  .addEventListener("click", async () => {
    try {
      const resposta = await fetch("/api/notifications/ler-todas", {
        method: "PATCH",
        credentials: "same-origin",
      });
      const resultado = await resposta.json();
      if (!resposta.ok) alert(resultado.mensagem);
      await carregarNotificacoes();
    } catch (error) {
      console.error("Erro ao marcar notificações:", error);
    }
  });

const areaDesempenho = document.getElementById("area-desempenho-profissional");
document.getElementById("btn-desempenho").addEventListener("click", () => {
  if (abrirAreaUnica(areaDesempenho)) carregarDesempenhoProfissional();
});

async function carregarDesempenhoProfissional() {
  const painel = document.getElementById("metricas-profissional");
  painel.innerHTML = "";
  try {
    const resposta = await fetch("/api/dashboard/profissional", {
      credentials: "same-origin",
    });
    const resultado = await resposta.json();
    if (!resposta.ok) {
      painel.textContent = resultado.mensagem;
      return;
    }
    const dados = resultado.desempenho;
    const metricas = [
      ["Serviços concluídos", dados.servicos_concluidos],
      ["Agendamentos ativos", dados.agendamentos_ativos],
      [
        "Faturamento aprovado",
        "R$ " + Number(dados.faturamento).toFixed(2).replace(".", ","),
      ],
      ["Avaliações recebidas", dados.quantidade_avaliacoes],
      ["Média das notas", Number(dados.media_notas).toFixed(1) + " / 5"],
    ];
    metricas.forEach(([rotulo, valor]) => {
      const card = document.createElement("div");
      card.classList.add("metric-card");
      const nome = document.createElement("p");
      nome.textContent = rotulo;
      const numero = document.createElement("strong");
      numero.textContent = valor;
      card.append(nome, numero);
      painel.appendChild(card);
    });
  } catch (error) {
    console.error("Erro ao carregar desempenho:", error);
    painel.textContent = "Não foi possível carregar os indicadores.";
  }
}

const areaSegurancaConta = document.getElementById("area-seguranca-conta");

document.getElementById("btn-perfil-cliente")?.addEventListener("click", () => {
  const area = document.getElementById("area-seguranca-conta");
  if (abrirAreaUnica(area)) carregarDadosConta();
});

document.getElementById("btn-seguranca-cliente")?.addEventListener("click", () => {
  if (abrirAreaUnica(areaSegurancaConta)) carregarDadosConta();
});

document.getElementById("btn-seguranca-profissional")?.addEventListener("click", () => {
  if (abrirAreaUnica(areaSegurancaConta)) carregarDadosConta();
});

async function carregarDadosConta() {
  try {
    const resposta = await fetch("/api/profile/conta", {
      credentials: "same-origin",
    });
    const resultado = await resposta.json();
    if (!resposta.ok) {
      alert(resultado.mensagem);
      return;
    }
    document.getElementById("conta-nome").value = resultado.conta.name || "";
    document.getElementById("conta-email").value = resultado.conta.email || "";
    document.getElementById("conta-telefone").value =
      resultado.conta.phone || "";
    document.getElementById("conta-cidade").value = resultado.conta.city || "";
    const usuario = JSON.parse(sessionStorage.getItem("usuario") || "null");
    const preview = document.getElementById("preview-foto-perfil");
    if (preview && usuario?.id) {
      preview.src = `/api/media/foto-perfil/${usuario.id}?atualizado=${Date.now()}`;
      preview.onerror = () => {
        preview.removeAttribute("src");
      };
    }
  } catch (error) {
    console.error("Erro ao carregar conta:", error);
    alert("Não foi possível carregar os dados da conta.");
  }
}

document
  .getElementById("form-dados-conta")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    const dados = {
      name: document.getElementById("conta-nome").value,
      email: document.getElementById("conta-email").value,
      phone: document.getElementById("conta-telefone").value,
      city: document.getElementById("conta-cidade").value,
    };
    try {
      const resposta = await fetch("/api/profile/conta", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(dados),
      });
      const resultado = await resposta.json();
      if (!resposta.ok) {
        alert(resultado.mensagem);
        return;
      }
      const usuario = JSON.parse(sessionStorage.getItem("usuario") || "{}");
      usuario.name = resultado.usuario.name;
      usuario.email = resultado.usuario.email;
      sessionStorage.setItem("usuario", JSON.stringify(usuario));
      document.getElementById(
        usuario.role === "profissional" ? "nome-profissional" : "nome-cliente",
      ).textContent = usuario.name;
      alert(resultado.mensagem);
    } catch (error) {
      console.error("Erro ao salvar dados da conta:", error);
      alert("Não foi possível salvar seus dados.");
    }
  });

document
  .getElementById("form-alterar-senha")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const resposta = await fetch("/api/auth/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          senhaAtual: document.getElementById("senha-atual").value,
          novaSenha: document.getElementById("senha-nova").value,
        }),
      });
      const resultado = await resposta.json();
      alert(resultado.mensagem);
      if (resposta.ok) document.getElementById("form-alterar-senha").reset();
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      alert("Não foi possível alterar sua senha.");
    }
  });

document
  .getElementById("btn-desativar-conta")
  .addEventListener("click", async () => {
    const senha = document.getElementById("senha-desativar-conta").value;
    if (!senha) {
      alert("Informe sua senha para continuar.");
      return;
    }
    if (
      !confirm(
        "Tem certeza de que deseja desativar sua conta? Essa ação encerrará seu acesso à plataforma.",
      )
    )
      return;
    try {
      const resposta = await fetch("/api/auth/deactivate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ senha }),
      });
      const resultado = await resposta.json();
      if (!resposta.ok) {
        alert(resultado.mensagem);
        return;
      }
      sessionStorage.removeItem("usuario");
      atualizarNavegacao(false);
      limparDadosUsuario();
      abrirTela("inicio");
      alert(resultado.mensagem);
    } catch (error) {
      console.error("Erro ao desativar conta:", error);
      alert("Não foi possível desativar sua conta.");
    }
  });

const areaSuporte = document.getElementById("area-suporte");
document.getElementById("btn-suporte-cliente").addEventListener("click", () => {
  if (abrirAreaUnica(areaSuporte)) carregarDadosSuporte();
});
document
  .getElementById("btn-suporte-profissional")
  .addEventListener("click", () => {
    if (abrirAreaUnica(areaSuporte)) carregarDadosSuporte();
  });

async function carregarDadosSuporte() {
  const usuario = JSON.parse(sessionStorage.getItem("usuario") || "null");
  const select = document.getElementById("denuncia-agendamento");
  select.innerHTML = '<option value="">Selecione</option>';
  try {
    const caminho =
      usuario.role === "profissional"
        ? "/api/appointments/profissional"
        : "/api/appointments/cliente";
    const respostaAgendamentos = await fetch(caminho, {
      credentials: "same-origin",
    });
    const dadosAgendamentos = await respostaAgendamentos.json();
    if (respostaAgendamentos.ok) {
      (dadosAgendamentos.agendamentos || []).forEach((item) => {
        const opcao = document.createElement("option");
        opcao.value = item.id;
        const outraParte =
          usuario.role === "profissional" ? item.cliente : item.profissional;
        opcao.textContent = `#${item.id} - ${item.servico} - ${outraParte}`;
        select.appendChild(opcao);
      });
    }

    const respostaDenuncias = await fetch("/api/support/denuncias", {
      credentials: "same-origin",
    });
    const resultadoDenuncias = await respostaDenuncias.json();
    exibirDenuncias(resultadoDenuncias.denuncias || []);
  } catch (error) {
    console.error("Erro ao carregar suporte:", error);
    document.getElementById("lista-denuncias").textContent =
      "Não foi possível carregar as comunicações.";
  }
}

function exibirDenuncias(denuncias) {
  const lista = document.getElementById("lista-denuncias");
  lista.innerHTML = "";
  if (!denuncias.length) {
    lista.textContent = "Você ainda não registrou nenhuma comunicação.";
    return;
  }
  denuncias.forEach((denuncia) => {
    const card = document.createElement("div");
    card.classList.add("notification-item");
    const titulo = document.createElement("h3");
    titulo.textContent = `Protocolo #${denuncia.id} - ${denuncia.category}`;
    const descricao = document.createElement("p");
    descricao.textContent = denuncia.description;
    const status = document.createElement("small");
    status.textContent = `Status: ${denuncia.status} | Relacionado a: ${denuncia.outra_parte}`;
    card.append(titulo, descricao, status);
    lista.appendChild(card);
  });
}

document
  .getElementById("form-denuncia")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const resposta = await fetch("/api/support/denuncias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          appointment_id: document.getElementById("denuncia-agendamento").value,
          category: document.getElementById("denuncia-categoria").value,
          description: document.getElementById("denuncia-descricao").value,
        }),
      });
      const resultado = await resposta.json();
      if (!resposta.ok) {
        alert(resultado.mensagem);
        return;
      }
      alert(resultado.mensagem);
      document.getElementById("form-denuncia").reset();
      carregarDadosSuporte();
    } catch (error) {
      console.error("Erro ao enviar comunicação:", error);
      alert("Não foi possível enviar sua comunicação.");
    }
  });

const btnCarregarDenunciasAdmin = document.getElementById(
  "btn-carregar-denuncias-admin",
);
if (btnCarregarDenunciasAdmin) {
  btnCarregarDenunciasAdmin.addEventListener("click", carregarDenunciasAdmin);
}

async function carregarDenunciasAdmin() {
  const lista = document.getElementById("lista-denuncias-admin");
  if (!lista) return;
  lista.innerHTML = "";
  try {
    const resposta = await fetch("/api/support/admin/denuncias", {
      credentials: "same-origin",
    });
    const resultado = await resposta.json();
    if (!resposta.ok) {
      lista.textContent = resultado.mensagem;
      return;
    }
    if (!resultado.denuncias.length) {
      lista.textContent = "Não existem denúncias registradas.";
      return;
    }
    resultado.denuncias.forEach((denuncia) => {
      const card = document.createElement("div");
      card.classList.add("notification-item");
      const titulo = document.createElement("h3");
      titulo.textContent = `Protocolo #${denuncia.id} - ${denuncia.category}`;
      const pessoas = document.createElement("p");
      pessoas.textContent = `Denunciante: ${denuncia.denunciante} | Reportado: ${denuncia.pessoa_reportada}`;
      const descricao = document.createElement("p");
      descricao.textContent = denuncia.description;
      const select = document.createElement("select");
      ["aberta", "em_analise", "resolvida"].forEach((status) => {
        const opcao = document.createElement("option");
        opcao.value = status;
        opcao.textContent = status.replace("_", " ");
        select.appendChild(opcao);
      });
      select.value = denuncia.status;
      const salvar = document.createElement("button");
      salvar.classList.add("btn-primary");
      salvar.textContent = "Atualizar status";
      salvar.addEventListener("click", async () => {
        const atualizacao = await fetch(
          `/api/support/admin/denuncias/${denuncia.id}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ status: select.value }),
          },
        );
        const respostaAtualizacao = await atualizacao.json();
        alert(respostaAtualizacao.mensagem);
        if (atualizacao.ok) carregarDenunciasAdmin();
      });
      card.append(titulo, pessoas, descricao, select, salvar);
      lista.appendChild(card);
    });
  } catch (error) {
    console.error("Erro ao carregar painel administrativo:", error);
    lista.textContent = "Não foi possível carregar as denúncias.";
  }
}

verificarSessaoAtiva();
// Realça a opção selecionada no menu lateral e oculta a mensagem inicial.
document.querySelectorAll(".sidebar-link").forEach((botao) => {
  botao.addEventListener("click", () => {
    const menu = botao.closest(".sidebar-menu");
    if (!menu) return;

    menu.querySelectorAll(".sidebar-link").forEach((item) => {
      item.classList.remove("active");
    });

    botao.classList.add("active");

    const painel = botao.closest(".dashboard");
    const boasVindas = painel?.querySelector(".dashboard-welcome");

    if (boasVindas) {
      boasVindas.classList.add("hidden");
    }
  });
});

function arquivoParaDataUrl(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    leitor.readAsDataURL(arquivo);
  });
}

const formFotoPerfil = document.getElementById("form-foto-perfil");
const arquivoFotoPerfil = document.getElementById("arquivo-foto-perfil");
const previewFotoPerfil = document.getElementById("preview-foto-perfil");
if (arquivoFotoPerfil) {
  arquivoFotoPerfil.addEventListener("change", async () => {
    const arquivo = arquivoFotoPerfil.files[0];
    if (!arquivo) return;
    if (
      !/^image\/(jpeg|png|webp)$/.test(arquivo.type) ||
      arquivo.size > 4 * 1024 * 1024
    ) {
      alert("A foto deve ser JPG, PNG ou WebP e ter até 4 MB.");
      arquivoFotoPerfil.value = "";
      return;
    }
    previewFotoPerfil.src = await arquivoParaDataUrl(arquivo);
  });
}
if (formFotoPerfil) {
  formFotoPerfil.addEventListener("submit", async (event) => {
    event.preventDefault();
    const arquivo = arquivoFotoPerfil.files[0];
    if (!arquivo) return alert("Selecione uma foto.");
    const imagem = await arquivoParaDataUrl(arquivo);
    const resposta = await fetch("/api/media/foto-perfil", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ imagem }),
    });
    const dados = await resposta.json();
    alert(dados.mensagem);
    if (resposta.ok) {
      formFotoPerfil.reset();
      const usuario = JSON.parse(sessionStorage.getItem("usuario") || "null");
      if (usuario?.id)
        previewFotoPerfil.src = `/api/media/foto-perfil/${usuario.id}?atualizado=${Date.now()}`;
      await verificarFotoPerfilObrigatoria();
    }
  });
}

const areaChat = document.getElementById("area-chat");
const listaConversas = document.getElementById("lista-conversas");
const chatMensagens = document.getElementById("chat-mensagens");
const formChatMensagem = document.getElementById("form-chat-mensagem");
let conversaAtual = null;
const btnMensagensProfissional = document.getElementById(
  "btn-mensagens-profissional",
);
const btnMensagensCliente = document.getElementById("btn-mensagens-cliente");
if (btnMensagensProfissional)
  btnMensagensProfissional.addEventListener("click", () => {
    if (abrirAreaUnica(areaChat)) carregarConversas();
  });
if (btnMensagensCliente)
  btnMensagensCliente.addEventListener("click", () => {
    if (abrirAreaUnica(areaChat)) carregarConversas();
  });

async function iniciarConversa(profissionalId) {
  try {
    const resposta = await fetch("/api/chat/conversas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ professional_id: Number(profissionalId) }),
    });
    const dados = await resposta.json();
    if (!resposta.ok) return alert(dados.mensagem);
    abrirAreaUnica(areaChat);
    await carregarConversas();
    await abrirConversa(dados.conversa_id);
  } catch (error) {
    console.error(error);
    alert("Não foi possível iniciar a conversa.");
  }
}

async function carregarConversas() {
  const resposta = await fetch("/api/chat/conversas", {
    credentials: "same-origin",
  });
  const dados = await resposta.json();
  listaConversas.innerHTML = "";
  (dados.conversas || []).forEach((conversa) => {
    const botao = document.createElement("button");
    botao.className = "chat-conversation-button";
    botao.textContent = `${conversa.other_user_name} — ${conversa.last_message || "Inicie uma conversa"}`;
    botao.addEventListener("click", () => abrirConversa(conversa.id));
    listaConversas.appendChild(botao);
  });
  if (!dados.conversas || !dados.conversas.length)
    listaConversas.textContent = "Você ainda não possui conversas.";
}

async function abrirConversa(id) {
  conversaAtual = id;
  const resposta = await fetch(`/api/chat/conversas/${id}/mensagens`, {
    credentials: "same-origin",
  });
  const dados = await resposta.json();
  if (!resposta.ok) return alert(dados.mensagem);
  chatMensagens.innerHTML = "";
  const usuario = JSON.parse(sessionStorage.getItem("usuario") || "{}");
  dados.mensagens.forEach((mensagem) => {
    const linha = document.createElement("div");
    linha.className =
      mensagem.sender_id === usuario.id ? "chat-message own" : "chat-message";
    const avatar = document.createElement("img");
    avatar.className = "chat-avatar";
    avatar.alt = mensagem.sender_name;
    avatar.src = mensagem.sender_photo
      ? `data:${mensagem.sender_photo_mime};base64,${mensagem.sender_photo}`
      : `/api/media/foto-perfil/${mensagem.sender_id}`;
    avatar.onerror = () => {
      avatar.src = "";
      avatar.classList.add("avatar-placeholder");
    };
    avatar.addEventListener("click", () => abrirImagemAmpliada(avatar.src));
    const conteudo = document.createElement("div");
    conteudo.className = "chat-bubble";
    const nome = document.createElement("strong");
    nome.textContent = mensagem.sender_name;
    const texto = document.createElement("p");
    texto.textContent = mensagem.message;
    const hora = document.createElement("small");
    hora.textContent = new Date(mensagem.created_at).toLocaleString("pt-BR");
    conteudo.append(nome, texto, hora);
    linha.append(avatar, conteudo);
    chatMensagens.appendChild(linha);
  });
  chatMensagens.scrollTop = chatMensagens.scrollHeight;
}

if (formChatMensagem)
  formChatMensagem.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!conversaAtual) return alert("Selecione uma conversa.");
    const campo = document.getElementById("chat-texto");
    const resposta = await fetch(
      `/api/chat/conversas/${conversaAtual}/mensagens`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ message: campo.value }),
      },
    );
    const dados = await resposta.json();
    if (!resposta.ok) return alert(dados.mensagem);
    campo.value = "";
    await abrirConversa(conversaAtual);
    carregarConversas();
  });

function abrirImagemAmpliada(src) {
  if (!src || src === window.location.href) return;
  let modal = document.getElementById("modal-imagem-ampliada");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modal-imagem-ampliada";
    modal.className = "image-lightbox";
    const imagem = document.createElement("img");
    const fechar = document.createElement("button");
    fechar.type = "button";
    fechar.textContent = "Fechar";
    fechar.className = "btn-secondary";
    fechar.addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (event) => {
      if (event.target === modal) modal.classList.add("hidden");
    });
    modal.append(imagem, fechar);
    document.body.appendChild(modal);
  }
  modal.querySelector("img").src = src;
  modal.classList.remove("hidden");
}
