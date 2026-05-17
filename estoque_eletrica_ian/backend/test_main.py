from fastapi.testclient import TestClient
from main import app, banco_produtos

client = TestClient(app)

def setup_function():
    banco_produtos.clear()

def test_cadastrar_produto():
    response = client.post("/produtos", json={
        "codigo": "001",
        "nome": "Lâmpada LED",
        "quantidade_atual": 10,
        "quantidade_minima": 5,
        "preco_custo": 5.0,
        "preco_venda": 10.0
    })
    assert response.status_code == 200
    assert response.json()["nome"] == "Lâmpada LED"

def test_atualizar_estoque():
    client.post("/produtos", json={
        "codigo": "002",
        "nome": "Fio 2.5mm",
        "quantidade_atual": 50,
        "quantidade_minima": 20,
        "preco_custo": 2.0,
        "preco_venda": 4.0
    })
    
    # Simula venda de 10 unidades
    res = client.patch("/produtos/002", json={"quantidade": -10})
    assert res.status_code == 200
    assert res.json()["produto"]["quantidade_atual"] == 40
    
    # Simula entrada de 20 unidades
    res2 = client.patch("/produtos/002", json={"quantidade": 20})
    assert res2.status_code == 200
    assert res2.json()["produto"]["quantidade_atual"] == 60
