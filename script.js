// ================================================================
// 1. GESTÃO DE LOCALIZAÇÃO (API DO IBGE - ESTADOS E CIDADES)
// ================================================================

// Função
async function carregarEstados() {
    const ufSelect = document.getElementById('uf');
    // Verifica se elemento existe 
    if (!ufSelect) return;

    try {
        // Await para esperar resposta da API
        const response = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome');
        const estados = await response.json();
        
        ufSelect.innerHTML = '<option value="">Selecione um Estado</option>';
        estados.forEach(estado => {
            const option = document.createElement('option');
            option.value = estado.sigla;
            option.textContent = estado.nome;
            ufSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao carregar estados:", error);
    }
}

async function carregarCidades(siglaUF, cidadeSelecionada = "") {
    const cidadeSelect = document.getElementById('cidade');
    if (!cidadeSelect || !siglaUF) return;

    cidadeSelect.innerHTML = '<option value="">Carregando cidades...</option>';

    try {
        const response = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${siglaUF}/municipios?orderBy=nome`);
        const cidades = await response.json();

        cidadeSelect.innerHTML = '<option value="">Selecione uma Cidade</option>';
        cidades.forEach(cidade => {
            const option = document.createElement('option');
            option.value = cidade.nome;
            option.textContent = cidade.nome;
            if (cidade.nome === cidadeSelecionada) option.selected = true;
            cidadeSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao carregar cidades:", error);
    }
}

// Evento para carregar cidades quando mudar o Estado manualmente
const ufElement = document.getElementById('uf');
if (ufElement) {
    ufElement.addEventListener('change', (e) => {
        carregarCidades(e.target.value);
    });
}

// Inicia os estados
carregarEstados();

// ================================================================
// 2. BUSCA POR CEP (VIACEP)
// ================================================================
const cepIn = document.getElementById('cep');
if (cepIn) {
    cepIn.onblur = async () => {
        const cep = cepIn.value.replace(/\D/g, '');
        if (cep.length !== 8) return;

        try {
            const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = await res.json();
            if (!data.erro) {
                document.getElementById('rua').value = `${data.logradouro}, ${data.bairro}`;
                document.getElementById('uf').value = data.uf;
                // Busca cidades do estado e seleciona a cidade do CEP
                await carregarCidades(data.uf, data.localidade);
            }
        } catch (err) {
            console.error("Erro na busca de CEP:", err);
        }
    };
}

// ================================================================
// 3. CADASTRO DE ENTIDADES (TABELA E JSON NO CONSOLE)
// ================================================================
let listaEntidades = [];
const formEnt = document.getElementById('formEntidade');
if (formEnt) {
    formEnt.onsubmit = (e) => {
        e.preventDefault();
        
        const cap = parseInt(document.getElementById('entCapacidade').value);
        
        // Bloqueio de números negativos
        if (cap < 0) {
            alert("Erro: A capacidade de animais não pode ser negativa!");
            return;
        }

        const obj = {
            nome: document.getElementById('entNome').value,
            tipo: document.getElementById('entTipo').value,
            capacidade: cap,
            responsavel: document.getElementById('entResp').value,
            endereco: `${document.getElementById('rua').value} - ${document.getElementById('cidade').value}/${document.getElementById('uf').value}`
        };

        listaEntidades.push(obj);

        // Inserir na Tabela
        const tbody = document.querySelector('#tabelaEntidades tbody');
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${obj.nome}</td>
            <td>${obj.tipo}</td>
            <td>${obj.capacidade}</td>
            <td>${obj.responsavel}</td>
            <td>${obj.endereco}</td>
        `;

        // JSON apenas para o Desenvolvedor (Console)
        console.clear();
        console.log("--- BASE DE DADOS ATUALIZADA (JSON) ---");
        console.log(JSON.stringify(listaEntidades, null, 2));

        formEnt.reset();
        document.getElementById('cidade').innerHTML = '<option value="">Selecione o Estado primeiro</option>';
    };
}

// ================================================================
// 4. LOGIN E CADASTRO DE USUÁRIOS (LOCALSTORAGE)
// ================================================================

// Lógica de Login
const loginForm = document.getElementById('loginForm');
if(loginForm) {
    const userIn = document.getElementById('loginUser'), passIn = document.getElementById('loginPass');
    const btn = document.getElementById('btnLogin'), errorDiv = document.getElementById('loginError');

    loginForm.onsubmit = (e) => {
        e.preventDefault();
        const usuarioSalvo = JSON.parse(localStorage.getItem('usuarioCadastrado'));

        // Verifica se é o admin padrão OU o usuário que acabou de ser cadastrado
        if ((usuarioSalvo && userIn.value === usuarioSalvo.nome && passIn.value === usuarioSalvo.senha) || 
            (userIn.value === 'admin' && passIn.value === '123456')) {
            window.location.href = 'cadastroentidade.html'; // Sucesso: Vai para o sistema
        } else {
            errorDiv.style.display = 'block'; // Erro: Mostra mensagem na tela
        }
    };

    [userIn, passIn].forEach(el => el.oninput = () => btn.disabled = !(userIn.value && passIn.value));
}

// Lógica de Cadastro de Usuário
const formUser = document.getElementById('formUser');
if(formUser) {
    const u = document.getElementById('regUser'), p = document.getElementById('regPass'), 
          c = document.getElementById('regConfirm'), btn = document.getElementById('btnRegSave');

    formUser.onsubmit = (e) => {
        e.preventDefault();
        // Salva no LocalStorage para o Login ler depois
        localStorage.setItem('usuarioCadastrado', JSON.stringify({ nome: u.value, senha: p.value }));
        
        document.getElementById('regOutput').style.display = 'block';
        setTimeout(() => window.location.href = 'login.html', 1500); // Volta para o login para testar
    };

    [u, p, c].forEach(el => el.oninput = () => {
        const valido = u.value.length >= 4 && p.value.length >= 6 && p.value === c.value;
        btn.disabled = !valido; // Habilita/desabilita botão
    });
}