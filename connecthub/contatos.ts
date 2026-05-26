type Categoria = "amigo" | "trabalho" | "familia" | "outro";

const CATEGORIAS_VALIDAS: readonly Categoria[] = ["amigo", "trabalho", "familia", "outro"];

interface Contato {
  id: number;
  nome: string;
  telefone: string;
  email?: string;
  categoria: Categoria;
  favoritado: boolean;
}

type ContatoInput = Omit<Contato, "id">;
type ContatoUpdate = Partial<Omit<Contato, "id">>;
type ContatoPublico = Readonly<Contato>;

type Listener = (contatos: ContatoPublico[]) => void;

function isCategoriaValida(valor: string): valor is Categoria {
  return CATEGORIAS_VALIDAS.some((c) => c === valor);
}

function exibirErro(mensagem: string): void {
  const erroId = "mensagem-erro";
  let div = document.getElementById(erroId);
  if (!div) {
    div = document.createElement("div");
    div.id = erroId;
    div.style.cssText =
      "background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;" +
      "border-radius:6px;padding:0.75rem 1rem;margin-bottom:1rem";
    const ul = document.getElementById("lista");
    ul?.parentElement?.insertBefore(div, ul);
  }
  div.textContent = mensagem;
  div.style.display = "block";
  setTimeout(() => {
    if (div) div.style.display = "none";
  }, 4000);
}

class AgendaContatos {
  private contatos: Contato[] = [];
  private proximoId = 1;
  private ouvintes: Listener[] = [];

  private notificar(): void {
    const snapshot = this.listar();
    this.ouvintes.forEach((fn) => fn(snapshot));
  }

  subscribe(fn: Listener): () => void {
    this.ouvintes = [...this.ouvintes, fn];
    return () => {
      this.ouvintes = this.ouvintes.filter((o) => o !== fn);
    };
  }

  criar(dados: ContatoInput): ContatoPublico {
    const novo: Contato = { id: this.proximoId++, ...dados };
    this.contatos = [...this.contatos, novo];
    this.notificar();
    return Object.freeze({ ...novo });
  }

  buscarPorId(id: number): ContatoPublico | undefined {
    const contato = this.contatos.find((c) => c.id === id);
    return contato ? Object.freeze({ ...contato }) : undefined;
  }

  listar(): ContatoPublico[] {
    return this.contatos.map((c) => Object.freeze({ ...c }));
  }

  atualizar(id: number, dados: ContatoUpdate): ContatoPublico | undefined {
    let atualizado: Contato | undefined;
    this.contatos = this.contatos.map((c) => {
      if (c.id !== id) return c;
      atualizado = { ...c, ...dados };
      return atualizado;
    });
    if (!atualizado) return undefined;
    this.notificar();
    return Object.freeze({ ...atualizado });
  }

  remover(id: number): boolean {
    const antes = this.contatos.length;
    this.contatos = this.contatos.filter((c) => c.id !== id);
    const removeu = this.contatos.length < antes;
    if (removeu) this.notificar();
    return removeu;
  }
}

function extrairCampo<T, K extends keyof T>(lista: T[], campo: K): T[K][] {
  return lista.map((item) => item[campo]);
}

function exibirTabelaDeCampo<K extends keyof ContatoPublico>(
  campo: K,
  contatos: ContatoPublico[]
): void {
  const valores = extrairCampo(contatos, campo);

  const secaoId = "tabela-exportacao";
  let secao = document.getElementById(secaoId);
  if (!secao) {
    secao = document.createElement("section");
    secao.id = secaoId;
    document.body.appendChild(secao);
  }

  secao.innerHTML = `<h2>Campo exportado: <em>${campo}</em></h2>`;

  const table = document.createElement("table");
  table.style.cssText = "border-collapse:collapse;width:100%;margin-top:0.5rem";

  const thead = table.createTHead();
  const headerRow = thead.insertRow();
  ["#", String(campo)].forEach((texto) => {
    const th = document.createElement("th");
    th.textContent = texto;
    th.style.cssText =
      "border:1px solid #ddd;padding:0.5rem 1rem;background:#f5f5f5;text-align:left";
    headerRow.appendChild(th);
  });

  const tbody = table.createTBody();
  valores.forEach((valor, i) => {
    const row = tbody.insertRow();
    [String(i + 1), String(valor ?? "—")].forEach((texto) => {
      const td = row.insertCell();
      td.textContent = texto;
      td.style.cssText = "border:1px solid #ddd;padding:0.5rem 1rem";
    });
  });

  secao.appendChild(table);
  console.table(valores.map((v, i) => ({ "#": i + 1, [campo]: v })));
}

function renderizarLista(contatos: ContatoPublico[]): void {
  const ul = document.getElementById("lista") as HTMLUListElement;
  ul.innerHTML = "";

  contatos.forEach((contato) => {
    const li = document.createElement("li");

    const info = document.createElement("div");
    info.className = "info";
    info.innerHTML = `<strong>${contato.nome}</strong><span class="categoria">${contato.categoria}</span>`;

    const acoes = document.createElement("div");
    acoes.className = "acoes-contato";

    const estrela = document.createElement("button");
    estrela.className = "estrela" + (contato.favoritado ? " favoritado" : "");
    estrela.addEventListener("click", () => {
      agenda.atualizar(contato.id, { favoritado: !contato.favoritado });
    });

    const btnRemover = document.createElement("button");
    btnRemover.className = "btn-remover-inline";
    btnRemover.textContent = "remover";
    btnRemover.addEventListener("click", () => {
      agenda.remover(contato.id);
    });

    acoes.appendChild(estrela);
    acoes.appendChild(btnRemover);
    li.appendChild(info);
    li.appendChild(acoes);
    ul.appendChild(li);
  });

  const campo = (document.getElementById("campo-exportar") as HTMLSelectElement).value as keyof ContatoPublico;
  exibirTabelaDeCampo(campo, contatos);
}

function inicializarFormularios(): void {
  const formCriar = document.getElementById("form-criar") as HTMLFormElement;
  formCriar.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome      = (document.getElementById("criar-nome") as HTMLInputElement).value.trim();
    const telefone  = (document.getElementById("criar-telefone") as HTMLInputElement).value.trim();
    const email     = (document.getElementById("criar-email") as HTMLInputElement).value.trim();
    const categoria = (document.getElementById("criar-categoria") as HTMLSelectElement).value;
    const favoritado = (document.getElementById("criar-favoritado") as HTMLInputElement).checked;

    if (!isCategoriaValida(categoria)) {
      exibirErro(`Categoria invalida: "${categoria}".`);
      return;
    }

    agenda.criar({ nome, telefone, email: email || undefined, categoria, favoritado });
    formCriar.reset();
  });

  // --- Buscar por ID ---
  document.getElementById("btn-buscar")!.addEventListener("click", () => {
    const id = Number((document.getElementById("busca-id") as HTMLInputElement).value);
    const div = document.getElementById("resultado-busca") as HTMLDivElement;
    const contato = agenda.buscarPorId(id);

    if (!contato) {
      div.textContent = `Nenhum contato encontrado com id ${id}.`;
    } else {
      div.innerHTML =
        `<strong>${contato.nome}</strong> &mdash; ${contato.telefone}<br>` +
        `Categoria: ${contato.categoria} | ` +
        `E-mail: ${contato.email ?? "—"} | ` +
        `Favorito: ${contato.favoritado ? "sim" : "nao"}`;
    }
    div.style.display = "block";
  });

  // --- Atualizar ---
  const formAtualizar = document.getElementById("form-atualizar") as HTMLFormElement;
  formAtualizar.addEventListener("submit", (e) => {
    e.preventDefault();
    const id        = Number((document.getElementById("atualizar-id") as HTMLInputElement).value);
    const nome      = (document.getElementById("atualizar-nome") as HTMLInputElement).value.trim();
    const telefone  = (document.getElementById("atualizar-telefone") as HTMLInputElement).value.trim();
    const email     = (document.getElementById("atualizar-email") as HTMLInputElement).value.trim();
    const categoria = (document.getElementById("atualizar-categoria") as HTMLSelectElement).value;

    const dados: ContatoUpdate = {};
    if (nome)     dados.nome     = nome;
    if (telefone) dados.telefone = telefone;
    if (email)    dados.email    = email;
    if (categoria) {
      if (!isCategoriaValida(categoria)) {
        exibirErro(`Categoria invalida: "${categoria}".`);
        return;
      }
      dados.categoria = categoria;
    }

    const resultado = agenda.atualizar(id, dados);
    if (!resultado) exibirErro(`Contato com id ${id} nao encontrado.`);
    else formAtualizar.reset();
  });

  document.getElementById("btn-remover")!.addEventListener("click", () => {
    const id = Number((document.getElementById("remover-id") as HTMLInputElement).value);
    const removeu = agenda.remover(id);
    if (!removeu) exibirErro(`Contato com id ${id} nao encontrado.`);
    else (document.getElementById("remover-id") as HTMLInputElement).value = "";
  });

  // --- Exportacao: atualiza tabela ao trocar o campo ---
  document.getElementById("campo-exportar")!.addEventListener("change", () => {
    exibirTabelaDeCampo(
      (document.getElementById("campo-exportar") as HTMLSelectElement).value as keyof ContatoPublico,
      agenda.listar()
    );
  });
}

const agenda = new AgendaContatos();

const cancelarRenderizacao = agenda.subscribe(renderizarLista);

inicializarFormularios();

const dadosIniciais: Array<{ nome: string; telefone: string; email?: string; categoria: string; favoritado: boolean }> = [
  { nome: "Ana Lima", telefone: "11999990001", categoria: "amigo", favoritado: true },
  { nome: "Carlos Souza", telefone: "11999990002", email: "carlos@empresa.com", categoria: "trabalho", favoritado: false },
  { nome: "Maria Ramos", telefone: "11999990003", categoria: "familia", favoritado: true },
];

dadosIniciais.forEach(({ categoria, ...resto }) => {
  if (!isCategoriaValida(categoria)) {
    exibirErro(`Categoria invalida: "${categoria}". Use: ${CATEGORIAS_VALIDAS.join(", ")}.`);
    return;
  }
  agenda.criar({ ...resto, categoria });
});