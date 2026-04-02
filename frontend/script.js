//Define o endereço do servidor backend onde as requisições serão enviadas.
const API_URL = "http://localhost:3000";

//Função para alternar entre as seções do sistema.
//O uso do async permite que a função espere por respostas do banco de dados. 
async function showSection(id) {
    //Esconde todas as seções antes de mostra a desejada.
    document.querySelectorAll('main section').forEach(s => s.style.display ='none');
    //Torna visível a seção correspondente ao id passado.
    document.getElementById(id).style.display = 'block'; 

    //Depedendo da tela aberta, dispara a função para carregar os dados atualizados.
    if (id === 'gerenciar')
        //Se for a tela principal, carrega os cartões.
        renderKanban();

    if (id === 'cadastro-tarefa')
        //Se for cadastro carrega os cartões de tarefas.
        updateUsersSelect();
}

//Evento de submissão do formulário de Cadastro de Usuário.
//Usa e.preventDefault() para evitar que a página recarregue.
document.getElementById('form-usuario').onsubmit = async (e) => {e.preventDefault();
    const nome = document.getElementById('user-nome').value;
    const email = document.getElementById('user-email').value;

    //Validação simples de e-mail (Exigência comum em lógica de programação).
    if(!email.includes('@'))
        return alert("Email inválido!");

    //Faz uma requisição POST para enviar o novo usuário para o backend.
    const response = await fetch(`${API_URL}/usuario`, {
        method: 'POST',
        //Informa que o corpo que é um JSON. 
        headers:{ 'Content-Type': 'application/json' }, //Informa que o corpo é um JSON.
        //Converte o objeto JavaScript em texto JSON.
        body: JSON.stringify({ nome, email })
    });

    if(response.ok){
        //Mensagem de alerta
        alert("Cadastro realizado com sucesso!");
        //Limpa os campos após o sucesso do cadastro.
        e.target.reset();
    }
};

//Evento de submissão do formulário de Cadastro de Tarefas.
document.getElementById('form-tarefa').onsubmit = async (e) => {e.preventDefault();
    //Captura os valores dos inputs do formulário.
    const taskData = {
        id_usuario: document.getElementById('task-usuario').value,
        descricao: document.getElementById('task-descricao').value,
        setor: document.getElementById('task-setor').value,
        prioridade: document.getElementById('task-prioridade').value
    };
    
    //Envia os dados da tarefa para o backend
    const response = await fetch(`${API_URL}/tarefas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
    });

    if(response.ok){
        alert("Tarefa cadastrada com sucesso!"); //Mensagempadrão para tarefa cadastrada com sucesso.
        e.target.reset();
        //Redireciona o usuário para tela do Kanban.
        showSection('gerenciar');
    };
};

//Função que busca os as tarefas no MySQL e cria os elementos visuais (cards).
async function renderKanban(){
    //Busca lista de tarefas através de uma requisição.
    const response = await fetch(`${API_URL}/tarefas`);
    //Transforma a resposta bruta em um array de objetos Javascript.
    const tarefas = await response.json();
    //Mapeia os IDs das colunas HTML de acordo com o status da tarefa.
    const cols = {'A Fazer': 'col-a-fazer', 'Fazendo': 'col-fazendo', 'Pronto': 'col-pronto' };
    //Limpa o conteúdo de todas as colunas antes de renderizar para não duplicar os dados.
    Object.values(cols).forEach(id => document.querySelector(`#${id}.cards`).innerHTML = '');
    //Percorre cada tarefa vindo do banco e criar o HTML do cartão.
    tarefas.forEach(t => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `<p><strong>Descrição:</strong> ${t.descricao}</p>
        <p><strong>Setor:</strong> ${t.setor}</p>
        <p><strong>Prioridade:</strong> ${t.prioridade}</p>
        <p><strong>Vinculado:</strong> ${t.usuario_nome}</p>
        <div class="card-btns">
           <select onchange ="updateStatus(${t.id_tarefa}, this.value)">
            <option value="A Fazer" ${t.status_tarefa === 'A Fazer' ? 'selected' : ''}>A Fazer</option>
            <option value="Fazendo" ${t.status_tarefa === 'Fazendo' ? 'selected' : ''}>Fazendo</option>
            <option value="Pronto" ${t.status_tarefa === 'Pronto' ? 'selected' : ''}>Pronto</option>
            <button onclick="deleteTask(${t.id_tarefa})">Excluir</button>
        </select>
        </div>`;

        //Adiciona o card criando dentro da coluna correta.
        document.querySelector(`#${cols[t.status_tarefa]}.cards`).appendChild(card);
  });
}

//Atualiza o status de uma tarefa no Banco de Dados (Exemplo: Movar uma tarefa de "A Fazer" para "Fazendo").
//Usa o método PUT para edição.
async function updateStatus(id, newStatus) {
    await fetch(`${API_URL}/tarefas/${id}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ status: newStatus })
    });
    //Atualiza a visualização do Kanban.
    renderKanban();
}

//Remove uma tarefa do Banco de Dados após a confirmação do usuário.
//Exibir janela de confirmação antes de apagar.
async function deleteTask(id){
    if(confirm("Confirma a exclusão desta tarefa?")){
        await fetch(`${API_URL}/tarefas/${id}`, {
            //Método para remoção de dados.
            method: 'DELETE'
        });
        renderKanban(); // Atualiza a visualização do Kanban.
    }
}

//Busca a lista de usuários do banco para preencher o campo <select> do formulário de tarefas.
//Garante atribuição a tarefas de usuários existentes.
async function updateUsersSelect(){
    const response = await fetch(`${API_URL}/usuarios`);
    const usuarios = await response.json();
    const select = document.getElementById('task-usuario');

    //Mapeia o array de usuários para cria elementos <option> no HTML.
    select.innerHTML = usuarios.map(u => `<option value="${u.id_usuario}">${u.nome}</option>`).join('');
}

//Confuração inicial: O sistema sempre começa exibindo a tela de Gerenciamento (Kanban).
showSection('gerenciar');