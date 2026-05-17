import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Package, AlertTriangle, Plus, Search, 
  ArrowUpCircle, ArrowDownCircle, Activity
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function App() {
  const [produtos, setProdutos] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [busca, setBusca] = useState('');
  const [cotacaoDolar, setCotacaoDolar] = useState(null);
  
  // Modals state
  const [showCadastro, setShowCadastro] = useState(false);
  const [showMovimentacao, setShowMovimentacao] = useState(false);
  const [movimentacaoTipo, setMovimentacaoTipo] = useState('entrada'); // 'entrada' ou 'saida'
  const [produtoSelecionado, setProdutoSelecionado] = useState('');

  // Formulário de Cadastro
  const [novoProduto, setNovoProduto] = useState({
    codigo: '', nome: '', quantidade_atual: '', quantidade_minima: '', preco_custo: '', preco_venda: ''
  });

  const [movimentacaoQtd, setMovimentacaoQtd] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const resProd = await axios.get(`${API_URL}/produtos`);
      setProdutos(resProd.data);
      const resAlertas = await axios.get(`${API_URL}/alertas`);
      setAlertas(resAlertas.data);
      try {
        const resDolar = await axios.get(`${API_URL}/cotacao-dolar`);
        setCotacaoDolar(resDolar.data.valor_em_reais);
      } catch (e) {
        console.error('Erro ao buscar cotação', e);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const handleCadastro = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/produtos`, {
        ...novoProduto,
        quantidade_atual: parseInt(novoProduto.quantidade_atual),
        quantidade_minima: parseInt(novoProduto.quantidade_minima),
        preco_custo: parseFloat(novoProduto.preco_custo),
        preco_venda: parseFloat(novoProduto.preco_venda)
      });
      setShowCadastro(false);
      setNovoProduto({codigo: '', nome: '', quantidade_atual: '', quantidade_minima: '', preco_custo: '', preco_venda: ''});
      carregarDados();
      alert('Produto cadastrado com sucesso!');
    } catch (error) {
      alert(error.response?.data?.detail || 'Erro ao cadastrar produto');
    }
  };

  const handleMovimentacao = async (e) => {
    e.preventDefault();
    if (!produtoSelecionado) return alert("Selecione um produto");
    
    let qtd = parseInt(movimentacaoQtd);
    if (movimentacaoTipo === 'saida') qtd = -qtd;

    try {
      await axios.patch(`${API_URL}/produtos/${produtoSelecionado}`, {
        quantidade: qtd
      });
      setShowMovimentacao(false);
      setMovimentacaoQtd('');
      carregarDados();
      alert('Estoque atualizado!');
    } catch (error) {
      alert(error.response?.data?.detail || 'Erro ao atualizar estoque');
    }
  };

  const produtosFiltrados = produtos.filter(p => 
    p.nome.toLowerCase().includes(busca.toLowerCase()) || 
    p.codigo.includes(busca)
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Cabeçalho */}
        <header className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-3 rounded-xl">
              <Package className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Estoque Elétrica</h1>
              <p className="text-sm text-slate-500">Gestão de inventário e alertas</p>
            </div>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <button onClick={() => setShowCadastro(true)} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Cadastrar Produto
            </button>
            <button onClick={() => { setShowMovimentacao(true); setMovimentacaoTipo('saida'); }} className="bg-rose-100 text-rose-700 px-4 py-2 rounded-lg hover:bg-rose-200 transition font-medium flex items-center gap-2">
              <ArrowDownCircle className="w-4 h-4" /> Venda
            </button>
            <button onClick={() => { setShowMovimentacao(true); setMovimentacaoTipo('entrada'); }} className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-200 transition font-medium flex items-center gap-2">
              <ArrowUpCircle className="w-4 h-4" /> Recebimento
            </button>
          </div>
        </header>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-blue-100 p-4 rounded-full">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total de Produtos</p>
              <h3 className="text-2xl font-bold text-gray-800">{produtos.length}</h3>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-emerald-100 p-4 rounded-full">
              <Package className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Itens em Estoque</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {produtos.reduce((acc, curr) => acc + curr.quantidade_atual, 0)}
              </h3>
            </div>
          </div>

          <div className={`p-6 rounded-2xl shadow-sm border flex items-center gap-4 transition-colors ${alertas.length > 0 ? 'bg-rose-50 border-rose-200' : 'bg-white border-gray-100'}`}>
            <div className={`${alertas.length > 0 ? 'bg-rose-100' : 'bg-gray-100'} p-4 rounded-full`}>
              <AlertTriangle className={`w-6 h-6 ${alertas.length > 0 ? 'text-rose-600' : 'text-gray-400'}`} />
            </div>
            <div>
              <p className={`text-sm font-medium ${alertas.length > 0 ? 'text-rose-600' : 'text-gray-500'}`}>Alertas de Reposição</p>
              <h3 className={`text-2xl font-bold ${alertas.length > 0 ? 'text-rose-700' : 'text-gray-800'}`}>{alertas.length}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-amber-100 p-4 rounded-full">
              <span className="text-amber-600 font-bold text-xl">$</span>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Cotação do Dólar</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {cotacaoDolar ? `R$ ${cotacaoDolar.toFixed(2)}` : 'Carregando...'}
              </h3>
            </div>
          </div>
        </div>

        {/* Tabela de Produtos */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-gray-800">Inventário</h2>
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input 
                type="text" 
                placeholder="Buscar por nome ou código..." 
                className="input-field pl-10"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-700 font-medium border-b border-gray-100">
                <tr>
                  <th className="py-4 px-6">Código</th>
                  <th className="py-4 px-6">Produto</th>
                  <th className="py-4 px-6 text-center">Qtd Atual</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Preço de Venda</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {produtosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-gray-400">Nenhum produto encontrado.</td>
                  </tr>
                ) : (
                  produtosFiltrados.map((p) => {
                    const critico = p.quantidade_atual === 0;
                    const baixo = p.quantidade_atual <= p.quantidade_minima && p.quantidade_atual > 0;
                    return (
                      <tr key={p.codigo} className="hover:bg-gray-50/50 transition">
                        <td className="py-4 px-6 font-medium text-gray-900">{p.codigo}</td>
                        <td className="py-4 px-6">{p.nome}</td>
                        <td className="py-4 px-6 text-center">
                          <span className="font-semibold text-gray-700">{p.quantidade_atual}</span>
                          <span className="text-xs text-gray-400 ml-1">/ min {p.quantidade_minima}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          {critico ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800">
                              Sem Estoque
                            </span>
                          ) : baixo ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                              Estoque Baixo
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                              Normal
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right font-medium text-gray-900">
                          R$ {p.preco_venda.toFixed(2)}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Cadastro */}
        {showCadastro && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Cadastrar Novo Produto</h2>
              <form onSubmit={handleCadastro} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Produto</label>
                    <input required type="text" className="input-field" value={novoProduto.nome} onChange={e => setNovoProduto({...novoProduto, nome: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Código</label>
                    <input required type="text" className="input-field" value={novoProduto.codigo} onChange={e => setNovoProduto({...novoProduto, codigo: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Qtd Atual</label>
                    <input required type="number" min="0" className="input-field" value={novoProduto.quantidade_atual} onChange={e => setNovoProduto({...novoProduto, quantidade_atual: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Qtd Mínima (Alerta)</label>
                    <input required type="number" min="0" className="input-field" value={novoProduto.quantidade_minima} onChange={e => setNovoProduto({...novoProduto, quantidade_minima: e.target.value})} />
                  </div>
                  <div className="col-span-2 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 mt-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Preço de Custo (R$)</label>
                      <input required type="number" step="0.01" min="0" className="input-field" value={novoProduto.preco_custo} onChange={e => setNovoProduto({...novoProduto, preco_custo: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Preço de Venda (R$)</label>
                      <input required type="number" step="0.01" min="0" className="input-field" value={novoProduto.preco_venda} onChange={e => setNovoProduto({...novoProduto, preco_venda: e.target.value})} />
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 justify-end mt-6">
                  <button type="button" onClick={() => setShowCadastro(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition">Cancelar</button>
                  <button type="submit" className="btn-primary">Salvar Produto</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Movimentação */}
        {showMovimentacao && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-gray-800">
                {movimentacaoTipo === 'saida' ? 'Registrar Venda/Saída' : 'Registrar Recebimento'}
              </h2>
              <form onSubmit={handleMovimentacao} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Produto</label>
                  <select required className="input-field" value={produtoSelecionado} onChange={e => setProdutoSelecionado(e.target.value)}>
                    <option value="">Selecione um produto...</option>
                    {produtos.map(p => (
                      <option key={p.codigo} value={p.codigo}>[{p.codigo}] {p.nome} (Disp: {p.quantidade_atual})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade</label>
                  <input required type="number" min="1" placeholder="Ex: 5" className="input-field" value={movimentacaoQtd} onChange={e => setMovimentacaoQtd(e.target.value)} />
                </div>
                <div className="flex gap-3 justify-end mt-6">
                  <button type="button" onClick={() => setShowMovimentacao(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition">Cancelar</button>
                  <button type="submit" className={`px-4 py-2 text-white rounded-lg font-medium transition shadow-sm ${movimentacaoTipo === 'saida' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}>
                    Confirmar {movimentacaoTipo === 'saida' ? 'Saída' : 'Entrada'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
