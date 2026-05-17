from fastapi.testclient import TestClient
from unittest.mock import patch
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

@patch("main.requests.get")
def test_cotacao_dolar_integracao(mock_get):
    # Mockando a resposta da API pública
    mock_get.return_value.status_code = 200
    mock_get.return_value.json.return_value = {
        "USDBRL": {"bid": "5.10"}
    }
    
    response = client.get("/cotacao-dolar")
    
    assert response.status_code == 200
    data = response.json()
    assert data["moeda"] == "USD"
    assert data["valor_em_reais"] == 5.10
    mock_get.assert_called_once_with("https://economia.awesomeapi.com.br/last/USD-BRL")
