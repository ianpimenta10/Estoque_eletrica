# Estoque Elétrica - Entrega Intermediária ⚡

> 🌐 **Aplicação em Produção:** [Acesse a aplicação online clicando aqui](COLOQUE_O_SEU_LINK_AQUI)

Este projeto é uma aplicação completa (Fullstack) para gerenciamento de estoque de produtos elétricos. Desenvolvido como parte do projeto de **Entrega Intermediária** do bootcamp, ele permite gerenciar a entrada, saída e o nível de estoque de produtos em uma loja de materiais elétricos.

## 🛠 Tecnologias Utilizadas

O projeto é dividido em duas partes principais:

### Backend (API)
- **Linguagem:** Python
- **Framework:** FastAPI
- **Validação de Dados:** Pydantic
- **Servidor:** Uvicorn

### Frontend (Interface de Usuário)
- **Linguagem:** JavaScript (ES6+)
- **Biblioteca:** React (via Vite)
- **Estilização:** Tailwind CSS
- **Ícones:** Lucide React
- **Requisições:** Axios

---

## ⚙️ Funcionalidades

- **Cadastro de Produtos:** Permite adicionar novos produtos informando código, nome, quantidade atual, quantidade mínima, preço de custo e preço de venda.
- **Listagem de Estoque:** Visualização de todos os produtos cadastrados e seus níveis de estoque em tempo real.
- **Atualização de Estoque:** Possibilidade de adicionar mais itens (entrada de produtos) ou reduzir a quantidade (venda de produtos).
- **Alertas de Estoque Baixo:** Sistema de notificação que identifica automaticamente quais produtos estão com o nível de estoque abaixo do mínimo configurado.

---

## 🚀 Como Executar o Projeto Localmente

### 1. Rodando o Backend (API)

Abra o terminal, navegue até a pasta do backend e inicie o servidor:

```bash
# 1. Navegue até a pasta do backend
cd estoque_eletrica_ian/backend

# 2. Crie e ative o ambiente virtual (Recomendado)
python -m venv venv
# No Windows:
venv\Scripts\activate

# 3. Instale as dependências (certifique-se de ter um arquivo requirements.txt ou instale o FastAPI)
pip install fastapi uvicorn pydantic

# 4. Inicie a API
uvicorn main:app --reload
```
> O backend estará rodando em `http://localhost:8000`

### 2. Rodando o Frontend (Interface)

Abra um **novo terminal**, navegue até a pasta do frontend e inicie a aplicação React:

```bash
# 1. Navegue até a pasta do frontend
cd estoque_eletrica_ian/frontend

# 2. Instale as dependências do Node.js
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```
> O frontend estará disponível em `http://localhost:5173` (ou a porta indicada no terminal).

---

## 📝 Endpoints da API

- `POST /produtos`: Cadastra um novo produto.
- `GET /produtos`: Retorna a lista de todos os produtos.
- `PATCH /produtos/{codigo}`: Atualiza a quantidade de um produto específico (valores positivos para entrada, negativos para venda).
- `GET /alertas`: Retorna a lista de produtos que estão com a quantidade igual ou abaixo do nível mínimo.

---

## 👨‍💻 Desenvolvedor
Projeto desenvolvido para a **Entrega Intermediária**.
