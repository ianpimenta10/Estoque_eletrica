from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import requests

app = FastAPI(title="Estoque Elétrica API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ProdutoBase(BaseModel):
    codigo: str
    nome: str
    quantidade_atual: int
    quantidade_minima: int
    preco_custo: float
    preco_venda: float

class ProdutoAtualizar(BaseModel):
    quantidade: int  # Pode ser positivo (entrada) ou negativo (venda)

# Banco de dados em memória
banco_produtos = []

@app.post("/produtos", response_model=ProdutoBase)
def cadastrar_produto(produto: ProdutoBase):
    for p in banco_produtos:
        if p.codigo == produto.codigo:
            raise HTTPException(status_code=400, detail="Produto com este código já existe.")
    banco_produtos.append(produto)
    return produto

@app.get("/produtos", response_model=List[ProdutoBase])
def listar_produtos():
    return banco_produtos

@app.patch("/produtos/{codigo}")
def atualizar_quantidade(codigo: str, atualizacao: ProdutoAtualizar):
    for p in banco_produtos:
        if p.codigo == codigo:
            nova_quantidade = p.quantidade_atual + atualizacao.quantidade
            if nova_quantidade < 0:
                raise HTTPException(status_code=400, detail="Estoque insuficiente para a venda.")
            p.quantidade_atual = nova_quantidade
            return {"mensagem": "Estoque atualizado", "produto": p}
    raise HTTPException(status_code=404, detail="Produto não encontrado")

@app.get("/alertas", response_model=List[ProdutoBase])
def listar_alertas():
    alertas = [p for p in banco_produtos if p.quantidade_atual <= p.quantidade_minima]
    return alertas

@app.get("/cotacao-dolar")
def obter_cotacao_dolar():
    try:
        # API Pública e gratuita de cotação de moedas
        response = requests.get("https://economia.awesomeapi.com.br/last/USD-BRL")
        response.raise_for_status()
        data = response.json()
        valor_dolar = float(data["USDBRL"]["bid"])
        return {"moeda": "USD", "valor_em_reais": valor_dolar}
    except Exception as e:
        raise HTTPException(status_code=503, detail="Erro ao conectar com API externa de cotação.")
