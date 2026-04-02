//Importação das Bibliotecas.
//Framework para criar o servidor e gerenciar as rotas.
const express = require('express');

//Driver para permitir a comunicação com banco MySQL.
const mysql = require('mysql2');

//Liberação de acesso do Frontend para o Backend.
const cors = require('cors');

const app = express();
//Ativa o CORS para evitar bloqueios de segurança entre portas diferentes.
app.use(cors());

//Configura o servidor para entender dados enviados no formato JSON.
app.use(express.json());

//CONFIGURAÇÃO DA CONEXÃO COM O BANCO DE DADOS MySQL (Deve bater com seu MySQL Workbench).
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'User-12910',
    database: 'gerenciamento_tarefas' //Nome do Banco de Dados criado.
});

//Estabelece a conexão com o banco de dados.
db.connect(err => {
    if (err) {
        console.error("Erro ao conectar ao MySQL:", err);
        return;
    }
    console.log("Conectado ao MySQL com sucesso!");
});

//--- ROTAS DO SISTEMA ---

//Rota: Listar Usuários
app.get('/usuarios', (req, res) => {
    //Comando SQL para buscar todos os usuários.
    db.query("SELECT * FROM usuario", (err, result) => {
       //Retorna erro se houver falha no SQL.
         if(err) return res.status(500).send(err);
         //Envia a lista de usuários em formato JSON para o frontend.
         res.json(result);
    });
});

//Rota: Cadastrar usuário.
app.post('/usuarios', (req, res) => {
    //Captura os dados enviados pelo formulário.
    const {nome, email} = req.body;
    //O ponto de interrogação evita os ataques de SQL Injection, tornando o código mais seguro.
    const sql = "INSERT INTO usuario (nome, email) VALUES (?, ?)";
    db.query(sql, [nome, email], (err) => {
        if(err) return res.status(500).send(err);
        //Mensagem exibida de cadastro.
        res.json({message: "Cadastro concluído com sucesso!"});
    });
});

//Rota: Listar Tarefas (Método GET para busacar tarefas no banco de dados).
app.get('/tarefas', (req, res) => {
    const sql = `SELECT t.*, u.nome AS nome FROM tarefas t JOIN usuario u ON t.id_usuario = u.id_usuario`;
    db.query(sql, (err, result) => {
        if(err) return res.status(500).send(err);
        res.json(result);
    });
});

//Rota: Cadastrar Tarefa (Método POST).
app.post('/tarefas', (req, res) => {
    const {id_usuario, descricao, setor, prioridade} = req.body;
    //Por padrão, toda tarefa nova começa com status "A Fazer".
    const sql = "INSERT INTO tarefas (id_usuario, descricao, setor, prioridade, status_tarefa) VALUES (?, ?, ?, ?, 'A Fazer')";
    db.query(sql, [id_usuario, descricao, setor, prioridade], (err) => {
        if(err) return res.status(500).json(err);
        res.json({message: "Tarefa cadastrada com sucesso!"});
    });
});

//Rota: Atualizar Tarefas (Método PUT).
app.put('/tarefas/:id', (req, res) => {
    const {status} = req.body;
    //Captura o ID da tarefa vindo pela URL.
    const id = req.params.id;
    db.query("UPDATE tarefas SET status_tarefa = ? WHERE id_tarefa = ?", [status, id], (err) => {
         if(err) return res.status(500).send(err);
         res.json({message: "Status atualizado!"});
       });
    });

//Rota: Deletar Tarefas (Método DELETE).
app.delete('/tarefas/:id', (req, res) => {
    const id = req.params.id;
    db.query("DELETE FROM tarefas WHERE id_tarefa = ?", [id], (err) => {
        if(err) return res.status(500).send(err);
        res.json({message: "Excluído com sucesso!"});
    });
});

//Define em qual porta o servidor vai "escutar" as requisições.
app.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));