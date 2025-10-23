'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Package, 
  Plus, 
  Minus, 
  ShoppingCart, 
  BarChart3, 
  Edit, 
  Trash2, 
  LogIn,
  LogOut,
  Calendar,
  User,
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign,
  Receipt,
  PiggyBank,
  Target,
  Eye,
  FileText,
  CreditCard,
  Users
} from 'lucide-react'

// Tipos de dados expandidos
interface Pedido {
  id: string
  nome: string
  tamanho: string
  precoVenda: number
  custo: number
  lucro: number
  quantidade: number
  cliente?: string
  origem: 'SITE' | 'LOJA' | 'MARKETPLACE'
  codigo?: string
  dataCadastro: string
}

interface MovimentacaoEstoque {
  id: string
  pedidoId: string
  nomePedido: string
  quantidade: number
  tipoOperacao: 'entrada' | 'saida'
  dataHora: string
  responsavel: string
  valor?: number
}

interface PedidoCompleto {
  id: string
  numeroPedido: string
  cliente: string
  status: 'em-andamento' | 'finalizado' | 'cancelado'
  pedidos: { pedidoId: string; quantidade: number; precoUnitario: number }[]
  valorTotal: number
  dataCriacao: string
}

interface Despesa {
  id: string
  descricao: string
  categoria: 'operacional' | 'marketing' | 'pessoal' | 'impostos' | 'taxas-importacao' | 'reenvios' | 'outros'
  valor: number
  data: string
  responsavel: string
  recorrente: boolean
}

interface Receita {
  id: string
  descricao: string
  fonte: 'vendas' | 'servicos' | 'outros'
  valor: number
  data: string
  observacoes?: string
}

// Nova interface para clientes
interface Cliente {
  id: string
  nome: string
  email: string
  telefone: string
  endereco: string
  tipo: 'novo' | 'recorrente'
  dataCadastro: string
  ultimaCompra?: string
  totalCompras: number
  valorTotalGasto: number
  observacoes?: string
}

// Interfaces para DRE e Fluxo de Caixa
interface ItemDRE {
  categoria: string
  valor: number
  tipo: 'receita' | 'despesa'
}

interface MovimentacaoFluxo {
  id: string
  descricao: string
  valor: number
  tipo: 'entrada' | 'saida'
  data: string
  categoria: string
}

export default function SistemaGerencial() {
  // Estados de autenticação
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loginData, setLoginData] = useState({ usuario: '', senha: '' })

  // Estados dos dados principais
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [movimentacoes, setMovimentacoes] = useState<MovimentacaoEstoque[]>([])
  const [pedidosCompletos, setPedidosCompletos] = useState<PedidoCompleto[]>([])
  const [despesas, setDespesas] = useState<Despesa[]>([])
  const [receitas, setReceitas] = useState<Receita[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])

  // Estados dos formulários
  const [novoPedido, setNovoPedido] = useState({
    nome: '',
    tamanho: '',
    precoVenda: '',
    custo: '',
    quantidade: '',
    cliente: '',
    origem: 'SITE' as 'SITE' | 'LOJA' | 'MARKETPLACE',
    codigo: ''
  })

  const [novaMovimentacao, setNovaMovimentacao] = useState({
    pedidoId: '',
    quantidade: '',
    tipoOperacao: 'entrada' as 'entrada' | 'saida',
    responsavel: '',
    valor: ''
  })

  const [novaDespesa, setNovaDespesa] = useState({
    descricao: '',
    categoria: 'operacional' as 'operacional' | 'marketing' | 'pessoal' | 'impostos' | 'taxas-importacao' | 'reenvios' | 'outros',
    valor: '',
    responsavel: '',
    recorrente: false
  })

  const [novaReceita, setNovaReceita] = useState({
    descricao: '',
    fonte: 'vendas' as 'vendas' | 'servicos' | 'outros',
    valor: '',
    observacoes: ''
  })

  const [novoCliente, setNovoCliente] = useState({
    nome: '',
    email: '',
    telefone: '',
    endereco: '',
    tipo: 'novo' as 'novo' | 'recorrente',
    observacoes: ''
  })

  // Estados de controle
  const [activeTab, setActiveTab] = useState('dashboard')
  const [editingPedido, setEditingPedido] = useState<Pedido | null>(null)
  const [viewingPedido, setViewingPedido] = useState<Pedido | null>(null)
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null)
  const [viewingCliente, setViewingCliente] = useState<Cliente | null>(null)
  const [filtroRelatorio, setFiltroRelatorio] = useState('mes')
  const [filtroFinanceiro, setFiltroFinanceiro] = useState('mes')

  // Carregar dados do localStorage apenas no cliente
  useEffect(() => {
    if (typeof window === 'undefined') return

    try {
      const savedData = {
        pedidos: localStorage.getItem('pedidos'),
        movimentacoes: localStorage.getItem('movimentacoes'),
        pedidosCompletos: localStorage.getItem('pedidosCompletos'),
        despesas: localStorage.getItem('despesas'),
        receitas: localStorage.getItem('receitas'),
        clientes: localStorage.getItem('clientes'),
        login: localStorage.getItem('isLoggedIn')
      }

      if (savedData.pedidos) setPedidos(JSON.parse(savedData.pedidos))
      if (savedData.movimentacoes) setMovimentacoes(JSON.parse(savedData.movimentacoes))
      if (savedData.pedidosCompletos) setPedidosCompletos(JSON.parse(savedData.pedidosCompletos))
      if (savedData.despesas) setDespesas(JSON.parse(savedData.despesas))
      if (savedData.receitas) setReceitas(JSON.parse(savedData.receitas))
      if (savedData.clientes) setClientes(JSON.parse(savedData.clientes))
      if (savedData.login === 'true') setIsLoggedIn(true)
    } catch (error) {
      console.error('Erro ao carregar dados do localStorage:', error)
    }
  }, [])

  // Salvar dados no localStorage apenas no cliente
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem('pedidos', JSON.stringify(pedidos))
    } catch (error) {
      console.error('Erro ao salvar pedidos:', error)
    }
  }, [pedidos])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem('movimentacoes', JSON.stringify(movimentacoes))
    } catch (error) {
      console.error('Erro ao salvar movimentações:', error)
    }
  }, [movimentacoes])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem('pedidosCompletos', JSON.stringify(pedidosCompletos))
    } catch (error) {
      console.error('Erro ao salvar pedidos completos:', error)
    }
  }, [pedidosCompletos])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem('despesas', JSON.stringify(despesas))
    } catch (error) {
      console.error('Erro ao salvar despesas:', error)
    }
  }, [despesas])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem('receitas', JSON.stringify(receitas))
    } catch (error) {
      console.error('Erro ao salvar receitas:', error)
    }
  }, [receitas])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem('clientes', JSON.stringify(clientes))
    } catch (error) {
      console.error('Erro ao salvar clientes:', error)
    }
  }, [clientes])

  // Função de login
  const handleLogin = () => {
    if (loginData.usuario === 'admin' && loginData.senha === '123456') {
      setIsLoggedIn(true)
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('isLoggedIn', 'true')
        } catch (error) {
          console.error('Erro ao salvar login:', error)
        }
      }
    } else {
      alert('Usuário ou senha incorretos!')
    }
  }

  // Função de logout
  const handleLogout = () => {
    setIsLoggedIn(false)
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('isLoggedIn')
      } catch (error) {
        console.error('Erro ao remover login:', error)
      }
    }
    setLoginData({ usuario: '', senha: '' })
  }

  // Adicionar pedido
  const adicionarPedido = () => {
    if (!novoPedido.nome || !novoPedido.precoVenda || !novoPedido.custo) {
      alert('Preencha pelo menos nome, preço de venda e custo!')
      return
    }

    const precoVenda = parseFloat(novoPedido.precoVenda)
    const custo = parseFloat(novoPedido.custo)
    const lucro = precoVenda - custo

    const pedido: Pedido = {
      id: Date.now().toString(),
      nome: novoPedido.nome,
      tamanho: novoPedido.tamanho,
      precoVenda,
      custo,
      lucro,
      quantidade: parseInt(novoPedido.quantidade) || 0,
      cliente: novoPedido.cliente,
      origem: novoPedido.origem,
      codigo: novoPedido.codigo,
      dataCadastro: new Date().toLocaleString('pt-BR')
    }

    setPedidos([...pedidos, pedido])
    setNovoPedido({
      nome: '',
      tamanho: '',
      precoVenda: '',
      custo: '',
      quantidade: '',
      cliente: '',
      origem: 'SITE',
      codigo: ''
    })
  }

  // Adicionar cliente
  const adicionarCliente = () => {
    if (!novoCliente.nome || !novoCliente.email) {
      alert('Preencha pelo menos nome e email!')
      return
    }

    const cliente: Cliente = {
      id: Date.now().toString(),
      nome: novoCliente.nome,
      email: novoCliente.email,
      telefone: novoCliente.telefone,
      endereco: novoCliente.endereco,
      tipo: novoCliente.tipo,
      dataCadastro: new Date().toLocaleString('pt-BR'),
      totalCompras: 0,
      valorTotalGasto: 0,
      observacoes: novoCliente.observacoes
    }

    setClientes([...clientes, cliente])
    setNovoCliente({
      nome: '',
      email: '',
      telefone: '',
      endereco: '',
      tipo: 'novo',
      observacoes: ''
    })
  }

  // Adicionar despesa
  const adicionarDespesa = () => {
    if (!novaDespesa.descricao || !novaDespesa.valor || !novaDespesa.responsavel) {
      alert('Preencha todos os campos obrigatórios!')
      return
    }

    const despesa: Despesa = {
      id: Date.now().toString(),
      descricao: novaDespesa.descricao,
      categoria: novaDespesa.categoria,
      valor: parseFloat(novaDespesa.valor),
      data: new Date().toLocaleString('pt-BR'),
      responsavel: novaDespesa.responsavel,
      recorrente: novaDespesa.recorrente
    }

    setDespesas([...despesas, despesa])
    setNovaDespesa({
      descricao: '',
      categoria: 'operacional',
      valor: '',
      responsavel: '',
      recorrente: false
    })
  }

  // Adicionar receita
  const adicionarReceita = () => {
    if (!novaReceita.descricao || !novaReceita.valor) {
      alert('Preencha descrição e valor!')
      return
    }

    const receita: Receita = {
      id: Date.now().toString(),
      descricao: novaReceita.descricao,
      fonte: novaReceita.fonte,
      valor: parseFloat(novaReceita.valor),
      data: new Date().toLocaleString('pt-BR'),
      observacoes: novaReceita.observacoes
    }

    setReceitas([...receitas, receita])
    setNovaReceita({
      descricao: '',
      fonte: 'vendas',
      valor: '',
      observacoes: ''
    })
  }

  // Calcular estatísticas financeiras
  const calcularEstatisticasFinanceiras = () => {
    const hoje = new Date()
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
    
    // Receitas do mês
    const receitasMes = receitas
      .filter(r => new Date(r.data) >= inicioMes)
      .reduce((total, r) => total + r.valor, 0)
    
    // Despesas do mês
    const despesasMes = despesas
      .filter(d => new Date(d.data) >= inicioMes)
      .reduce((total, d) => total + d.valor, 0)
    
    // Lucro líquido do mês
    const lucroLiquidoMes = receitasMes - despesasMes
    
    // Valor total em estoque
    const valorEstoque = pedidos.reduce((total, p) => total + (p.precoVenda * p.quantidade), 0)
    
    // Lucro potencial do estoque
    const lucroPotencial = pedidos.reduce((total, p) => total + (p.lucro * p.quantidade), 0)
    
    return {
      receitasMes,
      despesasMes,
      lucroLiquidoMes,
      valorEstoque,
      lucroPotencial,
      totalPedidos: pedidos.length,
      pedidosEmEstoque: pedidos.filter(p => p.quantidade > 0).length,
      totalClientes: clientes.length,
      clientesNovos: clientes.filter(c => c.tipo === 'novo').length,
      clientesRecorrentes: clientes.filter(c => c.tipo === 'recorrente').length
    }
  }

  // Calcular DRE Mensal
  const calcularDREMensal = () => {
    const hoje = new Date()
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
    
    // Receitas do mês
    const receitasBrutas = receitas
      .filter(r => new Date(r.data) >= inicioMes)
      .reduce((total, r) => total + r.valor, 0)
    
    // Despesas por categoria
    const despesasOperacionais = despesas
      .filter(d => new Date(d.data) >= inicioMes && d.categoria === 'operacional')
      .reduce((total, d) => total + d.valor, 0)
    
    const despesasMarketing = despesas
      .filter(d => new Date(d.data) >= inicioMes && d.categoria === 'marketing')
      .reduce((total, d) => total + d.valor, 0)
    
    const despesasPessoal = despesas
      .filter(d => new Date(d.data) >= inicioMes && d.categoria === 'pessoal')
      .reduce((total, d) => total + d.valor, 0)
    
    const impostos = despesas
      .filter(d => new Date(d.data) >= inicioMes && d.categoria === 'impostos')
      .reduce((total, d) => total + d.valor, 0)
    
    const taxasImportacao = despesas
      .filter(d => new Date(d.data) >= inicioMes && d.categoria === 'taxas-importacao')
      .reduce((total, d) => total + d.valor, 0)
    
    const reenvios = despesas
      .filter(d => new Date(d.data) >= inicioMes && d.categoria === 'reenvios')
      .reduce((total, d) => total + d.valor, 0)
    
    const outrasDesp = despesas
      .filter(d => new Date(d.data) >= inicioMes && d.categoria === 'outros')
      .reduce((total, d) => total + d.valor, 0)
    
    const totalDespesas = despesasOperacionais + despesasMarketing + despesasPessoal + impostos + taxasImportacao + reenvios + outrasDesp
    const lucroLiquido = receitasBrutas - totalDespesas
    
    return {
      receitasBrutas,
      despesasOperacionais,
      despesasMarketing,
      despesasPessoal,
      impostos,
      taxasImportacao,
      reenvios,
      outrasDesp,
      totalDespesas,
      lucroLiquido
    }
  }

  // Calcular Fluxo de Caixa
  const calcularFluxoCaixa = () => {
    const hoje = new Date()
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
    
    // Entradas (receitas)
    const entradas = receitas
      .filter(r => new Date(r.data) >= inicioMes)
      .map(r => ({
        id: r.id,
        descricao: r.descricao,
        valor: r.valor,
        tipo: 'entrada' as const,
        data: r.data,
        categoria: r.fonte
      }))
    
    // Saídas (despesas)
    const saidas = despesas
      .filter(d => new Date(d.data) >= inicioMes)
      .map(d => ({
        id: d.id,
        descricao: d.descricao,
        valor: d.valor,
        tipo: 'saida' as const,
        data: d.data,
        categoria: d.categoria
      }))
    
    const movimentacoes = [...entradas, ...saidas].sort((a, b) => 
      new Date(b.data).getTime() - new Date(a.data).getTime()
    )
    
    const totalEntradas = entradas.reduce((total, e) => total + e.valor, 0)
    const totalSaidas = saidas.reduce((total, s) => total + s.valor, 0)
    const saldoFinal = totalEntradas - totalSaidas
    
    return {
      movimentacoes,
      totalEntradas,
      totalSaidas,
      saldoFinal
    }
  }

  // Excluir pedido
  const excluirPedido = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este pedido?')) {
      setPedidos(pedidos.filter(p => p.id !== id))
    }
  }

  // Excluir cliente
  const excluirCliente = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
      setClientes(clientes.filter(c => c.id !== id))
    }
  }

  // Excluir despesa
  const excluirDespesa = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta despesa?')) {
      setDespesas(despesas.filter(d => d.id !== id))
    }
  }

  // Excluir receita
  const excluirReceita = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta receita?')) {
      setReceitas(receitas.filter(r => r.id !== id))
    }
  }

  // Editar pedido
  const editarPedido = (pedido: Pedido) => {
    const updatedPedidos = pedidos.map(p =>
      p.id === pedido.id ? { ...pedido, lucro: pedido.precoVenda - pedido.custo } : p
    )
    setPedidos(updatedPedidos)
    setEditingPedido(null)
  }

  // Editar cliente
  const editarCliente = (cliente: Cliente) => {
    const updatedClientes = clientes.map(c =>
      c.id === cliente.id ? cliente : c
    )
    setClientes(updatedClientes)
    setEditingCliente(null)
  }

  const stats = calcularEstatisticasFinanceiras()
  const dre = calcularDREMensal()
  const fluxoCaixa = calcularFluxoCaixa()

  // Tela de login
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-2xl bg-white border-gray-200">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-3">
              <Package className="h-10 w-10 text-blue-600" />
              Sistema Gerencial
            </CardTitle>
            <p className="text-gray-600 mt-2">Controle completo do seu negócio</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="usuario" className="text-gray-700">Usuário</Label>
              <Input
                id="usuario"
                type="text"
                placeholder="Digite seu usuário"
                value={loginData.usuario}
                onChange={(e) => setLoginData({ ...loginData, usuario: e.target.value })}
                className="h-12 bg-white border-gray-300 text-gray-900"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senha" className="text-gray-700">Senha</Label>
              <Input
                id="senha"
                type="password"
                placeholder="Digite sua senha"
                value={loginData.senha}
                onChange={(e) => setLoginData({ ...loginData, senha: e.target.value })}
                className="h-12 bg-white border-gray-300 text-gray-900"
              />
            </div>
            <Button 
              onClick={handleLogin} 
              className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              <LogIn className="mr-2 h-5 w-5" />
              Entrar
            </Button>
            <div className="text-sm text-gray-600 text-center bg-gray-50 p-4 rounded-lg">
              <p><strong>Usuário:</strong> admin</p>
              <p><strong>Senha:</strong> 123456</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Package className="h-8 w-8 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">Controle Loja</h1>
            </div>
            <Button 
              onClick={handleLogout} 
              variant="outline" 
              className="flex items-center gap-2 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 h-12 bg-white border-gray-200">
            <TabsTrigger value="dashboard" className="flex items-center gap-2 text-gray-700 data-[state=active]:text-blue-600 data-[state=active]:bg-blue-50">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="produtos" className="flex items-center gap-2 text-gray-700 data-[state=active]:text-blue-600 data-[state=active]:bg-blue-50">
              <Package className="h-4 w-4" />
              Produtos
            </TabsTrigger>
            <TabsTrigger value="clientes" className="flex items-center gap-2 text-gray-700 data-[state=active]:text-blue-600 data-[state=active]:bg-blue-50">
              <Users className="h-4 w-4" />
              Clientes
            </TabsTrigger>
            <TabsTrigger value="financeiro" className="flex items-center gap-2 text-gray-700 data-[state=active]:text-blue-600 data-[state=active]:bg-blue-50">
              <DollarSign className="h-4 w-4" />
              Financeiro
            </TabsTrigger>
            <TabsTrigger value="pedidos" className="flex items-center gap-2 text-gray-700 data-[state=active]:text-blue-600 data-[state=active]:bg-blue-50">
              <ShoppingCart className="h-4 w-4" />
              Pedidos
            </TabsTrigger>
            <TabsTrigger value="dre" className="flex items-center gap-2 text-gray-700 data-[state=active]:text-blue-600 data-[state=active]:bg-blue-50">
              <FileText className="h-4 w-4" />
              DRE
            </TabsTrigger>
            <TabsTrigger value="fluxo" className="flex items-center gap-2 text-gray-700 data-[state=active]:text-blue-600 data-[state=active]:bg-blue-50">
              <CreditCard className="h-4 w-4" />
              Fluxo Caixa
            </TabsTrigger>
          </TabsList>

          {/* Dashboard */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100">Receitas do Mês</p>
                      <p className="text-3xl font-bold">R$ {stats.receitasMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-blue-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-red-100">Despesas do Mês</p>
                      <p className="text-3xl font-bold">R$ {stats.despesasMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                    <TrendingDown className="h-8 w-8 text-red-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100">Lucro Líquido</p>
                      <p className="text-3xl font-bold">R$ {stats.lucroLiquidoMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                    <Target className="h-8 w-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100">Total Clientes</p>
                      <p className="text-3xl font-bold">{stats.totalClientes}</p>
                    </div>
                    <Users className="h-8 w-8 text-purple-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Resumo de Pedidos e Clientes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-gray-900">Pedidos em Destaque</CardTitle>
                </CardHeader>
                <CardContent>
                  {pedidos.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">Nenhum pedido cadastrado</p>
                  ) : (
                    <div className="space-y-4">
                      {pedidos
                        .sort((a, b) => b.lucro - a.lucro)
                        .slice(0, 5)
                        .map((pedido) => (
                          <div key={pedido.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                            <div>
                              <p className="font-medium text-gray-900">{pedido.nome}</p>
                              <p className="text-sm text-gray-600">
                                {pedido.tamanho && `Tamanho: ${pedido.tamanho} • `}
                                Estoque: {pedido.quantidade}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-green-600">
                                +R$ {pedido.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                              <p className="text-sm text-gray-600">
                                R$ {pedido.precoVenda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-gray-900">Resumo de Clientes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                    <span className="font-medium text-blue-700">Total de Clientes</span>
                    <span className="text-2xl font-bold text-blue-600">{stats.totalClientes}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                    <span className="font-medium text-green-700">Clientes Novos</span>
                    <span className="text-2xl font-bold text-green-600">{stats.clientesNovos}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg">
                    <span className="font-medium text-purple-700">Clientes Recorrentes</span>
                    <span className="text-2xl font-bold text-purple-600">{stats.clientesRecorrentes}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
                    <span className="font-medium text-orange-700">Valor em Estoque</span>
                    <span className="text-2xl font-bold text-orange-600">
                      R$ {stats.valorEstoque.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Produtos */}
          <TabsContent value="produtos" className="space-y-6">
            <Card className="bg-white border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900">Cadastrar Novo Pedido</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nome" className="text-gray-700">Nome do Pedido *</Label>
                    <Input
                      id="nome"
                      placeholder="Ex: On Running Cloudtilt x Loewe"
                      value={novoPedido.nome}
                      onChange={(e) => setNovoPedido({ ...novoPedido, nome: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tamanho" className="text-gray-700">Tamanho</Label>
                    <Input
                      id="tamanho"
                      placeholder="Ex: 35, M, G"
                      value={novoPedido.tamanho}
                      onChange={(e) => setNovoPedido({ ...novoPedido, tamanho: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="precoVenda" className="text-gray-700">Preço de Venda *</Label>
                    <Input
                      id="precoVenda"
                      type="number"
                      step="0.01"
                      placeholder="1842.55"
                      value={novoPedido.precoVenda}
                      onChange={(e) => setNovoPedido({ ...novoPedido, precoVenda: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="custo" className="text-gray-700">Custo *</Label>
                    <Input
                      id="custo"
                      type="number"
                      step="0.01"
                      placeholder="347.14"
                      value={novoPedido.custo}
                      onChange={(e) => setNovoPedido({ ...novoPedido, custo: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quantidade" className="text-gray-700">Quantidade</Label>
                    <Input
                      id="quantidade"
                      type="number"
                      placeholder="1"
                      value={novoPedido.quantidade}
                      onChange={(e) => setNovoPedido({ ...novoPedido, quantidade: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cliente" className="text-gray-700">Cliente</Label>
                    <Input
                      id="cliente"
                      placeholder="Ex: VALQUIRIA COSTA"
                      value={novoPedido.cliente}
                      onChange={(e) => setNovoPedido({ ...novoPedido, cliente: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="origem" className="text-gray-700">Origem</Label>
                    <Select
                      value={novoPedido.origem}
                      onValueChange={(value: 'SITE' | 'LOJA' | 'MARKETPLACE') => 
                        setNovoPedido({ ...novoPedido, origem: value })
                      }
                    >
                      <SelectTrigger className="h-12 bg-white border-gray-300 text-gray-900">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-gray-300">
                        <SelectItem value="SITE">SITE</SelectItem>
                        <SelectItem value="LOJA">LOJA</SelectItem>
                        <SelectItem value="MARKETPLACE">MARKETPLACE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button onClick={adicionarPedido} className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                      <Plus className="mr-2 h-4 w-4" />
                      Cadastrar
                    </Button>
                  </div>
                </div>
                {novoPedido.precoVenda && novoPedido.custo && (
                  <div className="mt-4 p-4 bg-green-50 rounded-lg">
                    <p className="text-green-700 font-medium">
                      Lucro Calculado: R$ {(parseFloat(novoPedido.precoVenda) - parseFloat(novoPedido.custo)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Lista de Pedidos */}
            <Card className="bg-white border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900">Pedidos Cadastrados ({pedidos.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {pedidos.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Nenhum pedido cadastrado</p>
                ) : (
                  <div className="space-y-4">
                    {pedidos.map((pedido) => (
                      <div key={pedido.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div className="flex-1">
                              <p className="font-medium text-lg text-gray-900">{pedido.nome}</p>
                              <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-1">
                                {pedido.tamanho && <span>Tamanho: {pedido.tamanho}</span>}
                                {pedido.cliente && <span>Cliente: {pedido.cliente}</span>}
                                <span>Origem: {pedido.origem}</span>
                                <span>Estoque: {pedido.quantidade}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-gray-900">R$ {pedido.precoVenda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                              <p className="text-sm text-gray-600">Custo: R$ {pedido.custo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                              <p className="text-sm font-medium text-green-600">
                                Lucro: R$ {pedido.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setViewingPedido(pedido)}
                                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl bg-white border-gray-200">
                              <DialogHeader>
                                <DialogTitle className="text-gray-900">Detalhes do Pedido</DialogTitle>
                              </DialogHeader>
                              {viewingPedido && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Nome</Label>
                                      <p className="text-lg font-medium text-gray-900">{viewingPedido.nome}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Tamanho</Label>
                                      <p className="text-lg text-gray-900">{viewingPedido.tamanho || 'Não informado'}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Preço de Venda</Label>
                                      <p className="text-lg font-bold text-blue-600">
                                        R$ {viewingPedido.precoVenda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                      </p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Custo</Label>
                                      <p className="text-lg font-bold text-red-600">
                                        R$ {viewingPedido.custo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                      </p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Lucro</Label>
                                      <p className="text-lg font-bold text-green-600">
                                        R$ {viewingPedido.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                      </p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Quantidade</Label>
                                      <p className="text-lg text-gray-900">{viewingPedido.quantidade}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Cliente</Label>
                                      <p className="text-lg text-gray-900">{viewingPedido.cliente || 'Não informado'}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Origem</Label>
                                      <p className="text-lg text-gray-900">{viewingPedido.origem}</p>
                                    </div>
                                  </div>
                                  <div>
                                    <Label className="text-sm font-medium text-gray-600">Data de Cadastro</Label>
                                    <p className="text-lg text-gray-900">{viewingPedido.dataCadastro}</p>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setEditingPedido(pedido)}
                                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-white border-gray-200">
                              <DialogHeader>
                                <DialogTitle className="text-gray-900">Editar Pedido</DialogTitle>
                              </DialogHeader>
                              {editingPedido && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Nome</Label>
                                      <Input
                                        value={editingPedido.nome}
                                        onChange={(e) => setEditingPedido({
                                          ...editingPedido,
                                          nome: e.target.value
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Tamanho</Label>
                                      <Input
                                        value={editingPedido.tamanho}
                                        onChange={(e) => setEditingPedido({
                                          ...editingPedido,
                                          tamanho: e.target.value
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Preço de Venda</Label>
                                      <Input
                                        type="number"
                                        step="0.01"
                                        value={editingPedido.precoVenda}
                                        onChange={(e) => setEditingPedido({
                                          ...editingPedido,
                                          precoVenda: parseFloat(e.target.value) || 0
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Custo</Label>
                                      <Input
                                        type="number"
                                        step="0.01"
                                        value={editingPedido.custo}
                                        onChange={(e) => setEditingPedido({
                                          ...editingPedido,
                                          custo: parseFloat(e.target.value) || 0
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Quantidade</Label>
                                      <Input
                                        type="number"
                                        value={editingPedido.quantidade}
                                        onChange={(e) => setEditingPedido({
                                          ...editingPedido,
                                          quantidade: parseInt(e.target.value) || 0
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Cliente</Label>
                                      <Input
                                        value={editingPedido.cliente || ''}
                                        onChange={(e) => setEditingPedido({
                                          ...editingPedido,
                                          cliente: e.target.value
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                  </div>
                                  <div className="p-4 bg-green-50 rounded-lg">
                                    <p className="text-green-700 font-medium">
                                      Lucro: R$ {(editingPedido.precoVenda - editingPedido.custo).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </p>
                                  </div>
                                  <Button 
                                    onClick={() => editarPedido(editingPedido)}
                                    className="w-full"
                                  >
                                    Salvar Alterações
                                  </Button>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => excluirPedido(pedido.id)}
                            className="border-gray-300 text-gray-700 hover:bg-gray-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Clientes */}
          <TabsContent value="clientes" className="space-y-6">
            <Card className="bg-white border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900">Cadastrar Novo Cliente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nomeCliente" className="text-gray-700">Nome *</Label>
                    <Input
                      id="nomeCliente"
                      placeholder="Ex: João Silva"
                      value={novoCliente.nome}
                      onChange={(e) => setNovoCliente({ ...novoCliente, nome: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emailCliente" className="text-gray-700">Email *</Label>
                    <Input
                      id="emailCliente"
                      type="email"
                      placeholder="joao@email.com"
                      value={novoCliente.email}
                      onChange={(e) => setNovoCliente({ ...novoCliente, email: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telefoneCliente" className="text-gray-700">Telefone</Label>
                    <Input
                      id="telefoneCliente"
                      placeholder="(11) 99999-9999"
                      value={novoCliente.telefone}
                      onChange={(e) => setNovoCliente({ ...novoCliente, telefone: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="enderecoCliente" className="text-gray-700">Endereço</Label>
                    <Input
                      id="enderecoCliente"
                      placeholder="Rua, número, bairro, cidade"
                      value={novoCliente.endereco}
                      onChange={(e) => setNovoCliente({ ...novoCliente, endereco: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tipoCliente" className="text-gray-700">Tipo de Cliente</Label>
                    <Select
                      value={novoCliente.tipo}
                      onValueChange={(value: 'novo' | 'recorrente') => 
                        setNovoCliente({ ...novoCliente, tipo: value })
                      }
                    >
                      <SelectTrigger className="h-12 bg-white border-gray-300 text-gray-900">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-gray-300">
                        <SelectItem value="novo">Cliente Novo</SelectItem>
                        <SelectItem value="recorrente">Cliente Recorrente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button onClick={adicionarCliente} className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
                      <Plus className="mr-2 h-4 w-4" />
                      Cadastrar Cliente
                    </Button>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <Label htmlFor="observacoesCliente" className="text-gray-700">Observações</Label>
                  <Input
                    id="observacoesCliente"
                    placeholder="Observações adicionais sobre o cliente"
                    value={novoCliente.observacoes}
                    onChange={(e) => setNovoCliente({ ...novoCliente, observacoes: e.target.value })}
                    className="h-12 bg-white border-gray-300 text-gray-900"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Lista de Clientes */}
            <Card className="bg-white border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900">Clientes Cadastrados ({clientes.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {clientes.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Nenhum cliente cadastrado</p>
                ) : (
                  <div className="space-y-4">
                    {clientes.map((cliente) => (
                      <div key={cliente.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3">
                                <p className="font-medium text-lg text-gray-900">{cliente.nome}</p>
                                <Badge variant={cliente.tipo === 'novo' ? 'default' : 'secondary'}>
                                  {cliente.tipo === 'novo' ? 'Novo' : 'Recorrente'}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-1">
                                <span>Email: {cliente.email}</span>
                                {cliente.telefone && <span>Tel: {cliente.telefone}</span>}
                                <span>Cadastro: {cliente.dataCadastro}</span>
                              </div>
                              {cliente.endereco && (
                                <p className="text-sm text-gray-600 mt-1">Endereço: {cliente.endereco}</p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-900">
                                Compras: {cliente.totalCompras}
                              </p>
                              <p className="text-sm text-gray-600">
                                Total Gasto: R$ {cliente.valorTotalGasto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setViewingCliente(cliente)}
                                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl bg-white border-gray-200">
                              <DialogHeader>
                                <DialogTitle className="text-gray-900">Detalhes do Cliente</DialogTitle>
                              </DialogHeader>
                              {viewingCliente && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Nome</Label>
                                      <p className="text-lg font-medium text-gray-900">{viewingCliente.nome}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Tipo</Label>
                                      <Badge variant={viewingCliente.tipo === 'novo' ? 'default' : 'secondary'}>
                                        {viewingCliente.tipo === 'novo' ? 'Cliente Novo' : 'Cliente Recorrente'}
                                      </Badge>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Email</Label>
                                      <p className="text-lg text-gray-900">{viewingCliente.email}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Telefone</Label>
                                      <p className="text-lg text-gray-900">{viewingCliente.telefone || 'Não informado'}</p>
                                    </div>
                                    <div className="col-span-2">
                                      <Label className="text-sm font-medium text-gray-600">Endereço</Label>
                                      <p className="text-lg text-gray-900">{viewingCliente.endereco || 'Não informado'}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Data de Cadastro</Label>
                                      <p className="text-lg text-gray-900">{viewingCliente.dataCadastro}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Total de Compras</Label>
                                      <p className="text-lg font-bold text-blue-600">{viewingCliente.totalCompras}</p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Valor Total Gasto</Label>
                                      <p className="text-lg font-bold text-green-600">
                                        R$ {viewingCliente.valorTotalGasto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                      </p>
                                    </div>
                                    {viewingCliente.ultimaCompra && (
                                      <div>
                                        <Label className="text-sm font-medium text-gray-600">Última Compra</Label>
                                        <p className="text-lg text-gray-900">{viewingCliente.ultimaCompra}</p>
                                      </div>
                                    )}
                                  </div>
                                  {viewingCliente.observacoes && (
                                    <div>
                                      <Label className="text-sm font-medium text-gray-600">Observações</Label>
                                      <p className="text-lg text-gray-900">{viewingCliente.observacoes}</p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setEditingCliente(cliente)}
                                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-white border-gray-200">
                              <DialogHeader>
                                <DialogTitle className="text-gray-900">Editar Cliente</DialogTitle>
                              </DialogHeader>
                              {editingCliente && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Nome</Label>
                                      <Input
                                        value={editingCliente.nome}
                                        onChange={(e) => setEditingCliente({
                                          ...editingCliente,
                                          nome: e.target.value
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Email</Label>
                                      <Input
                                        type="email"
                                        value={editingCliente.email}
                                        onChange={(e) => setEditingCliente({
                                          ...editingCliente,
                                          email: e.target.value
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Telefone</Label>
                                      <Input
                                        value={editingCliente.telefone}
                                        onChange={(e) => setEditingCliente({
                                          ...editingCliente,
                                          telefone: e.target.value
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-gray-700">Tipo</Label>
                                      <Select
                                        value={editingCliente.tipo}
                                        onValueChange={(value: 'novo' | 'recorrente') => 
                                          setEditingCliente({ ...editingCliente, tipo: value })
                                        }
                                      >
                                        <SelectTrigger className="bg-white border-gray-300 text-gray-900">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white border-gray-300">
                                          <SelectItem value="novo">Cliente Novo</SelectItem>
                                          <SelectItem value="recorrente">Cliente Recorrente</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="col-span-2 space-y-2">
                                      <Label className="text-gray-700">Endereço</Label>
                                      <Input
                                        value={editingCliente.endereco}
                                        onChange={(e) => setEditingCliente({
                                          ...editingCliente,
                                          endereco: e.target.value
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                    <div className="col-span-2 space-y-2">
                                      <Label className="text-gray-700">Observações</Label>
                                      <Input
                                        value={editingCliente.observacoes || ''}
                                        onChange={(e) => setEditingCliente({
                                          ...editingCliente,
                                          observacoes: e.target.value
                                        })}
                                        className="bg-white border-gray-300 text-gray-900"
                                      />
                                    </div>
                                  </div>
                                  <Button 
                                    onClick={() => editarCliente(editingCliente)}
                                    className="w-full"
                                  >
                                    Salvar Alterações
                                  </Button>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => excluirCliente(cliente.id)}
                            className="border-gray-300 text-gray-700 hover:bg-gray-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Estatísticas de Clientes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-blue-600">Clientes Novos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{stats.clientesNovos}</p>
                    <p className="text-sm text-gray-600">clientes novos cadastrados</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-green-600">Clientes Recorrentes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{stats.clientesRecorrentes}</p>
                    <p className="text-sm text-gray-600">clientes recorrentes</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-purple-600">Total de Clientes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{stats.totalClientes}</p>
                    <p className="text-sm text-gray-600">clientes na base</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Financeiro */}
          <TabsContent value="financeiro" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Despesas */}
              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900">
                    <Receipt className="h-5 w-5" />
                    Nova Despesa
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="descricaoDespesa" className="text-gray-700">Descrição *</Label>
                    <Input
                      id="descricaoDespesa"
                      placeholder="Ex: Aluguel, Marketing, Salários"
                      value={novaDespesa.descricao}
                      onChange={(e) => setNovaDespesa({ ...novaDespesa, descricao: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="categoriaDespesa" className="text-gray-700">Categoria</Label>
                    <Select
                      value={novaDespesa.categoria}
                      onValueChange={(value: 'operacional' | 'marketing' | 'pessoal' | 'impostos' | 'taxas-importacao' | 'reenvios' | 'outros') => 
                        setNovaDespesa({ ...novaDespesa, categoria: value })
                      }
                    >
                      <SelectTrigger className="h-12 bg-white border-gray-300 text-gray-900">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-gray-300">
                        <SelectItem value="operacional">Operacional</SelectItem>
                        <SelectItem value="marketing">Marketing</SelectItem>
                        <SelectItem value="pessoal">Pessoal</SelectItem>
                        <SelectItem value="impostos">Impostos</SelectItem>
                        <SelectItem value="taxas-importacao">Taxas de Importação</SelectItem>
                        <SelectItem value="reenvios">Reenvios</SelectItem>
                        <SelectItem value="outros">Outros</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="valorDespesa" className="text-gray-700">Valor *</Label>
                    <Input
                      id="valorDespesa"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={novaDespesa.valor}
                      onChange={(e) => setNovaDespesa({ ...novaDespesa, valor: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="responsavelDespesa" className="text-gray-700">Responsável *</Label>
                    <Input
                      id="responsavelDespesa"
                      placeholder="Nome do responsável"
                      value={novaDespesa.responsavel}
                      onChange={(e) => setNovaDespesa({ ...novaDespesa, responsavel: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <Button onClick={adicionarDespesa} className="w-full h-12 bg-red-600 hover:bg-red-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar Despesa
                  </Button>
                </CardContent>
              </Card>

              {/* Receitas */}
              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900">
                    <PiggyBank className="h-5 w-5" />
                    Nova Receita
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="descricaoReceita" className="text-gray-700">Descrição *</Label>
                    <Input
                      id="descricaoReceita"
                      placeholder="Ex: Venda de pedidos, Serviços"
                      value={novaReceita.descricao}
                      onChange={(e) => setNovaReceita({ ...novaReceita, descricao: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fonteReceita" className="text-gray-700">Fonte</Label>
                    <Select
                      value={novaReceita.fonte}
                      onValueChange={(value: 'vendas' | 'servicos' | 'outros') => 
                        setNovaReceita({ ...novaReceita, fonte: value })
                      }
                    >
                      <SelectTrigger className="h-12 bg-white border-gray-300 text-gray-900">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-gray-300">
                        <SelectItem value="vendas">Vendas</SelectItem>
                        <SelectItem value="servicos">Serviços</SelectItem>
                        <SelectItem value="outros">Outros</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="valorReceita" className="text-gray-700">Valor *</Label>
                    <Input
                      id="valorReceita"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={novaReceita.valor}
                      onChange={(e) => setNovaReceita({ ...novaReceita, valor: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="observacoesReceita" className="text-gray-700">Observações</Label>
                    <Input
                      id="observacoesReceita"
                      placeholder="Observações adicionais"
                      value={novaReceita.observacoes}
                      onChange={(e) => setNovaReceita({ ...novaReceita, observacoes: e.target.value })}
                      className="h-12 bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  <Button onClick={adicionarReceita} className="w-full h-12 bg-green-600 hover:bg-green-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar Receita
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Lista de Despesas e Receitas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-red-600">Despesas Recentes</CardTitle>
                </CardHeader>
                <CardContent>
                  {despesas.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">Nenhuma despesa registrada</p>
                  ) : (
                    <div className="space-y-3">
                      {despesas.slice().reverse().slice(0, 10).map((despesa) => (
                        <div key={despesa.id} className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{despesa.descricao}</p>
                            <p className="text-sm text-gray-600">
                              {despesa.categoria === 'taxas-importacao' ? 'Taxas de Importação' : 
                               despesa.categoria === 'reenvios' ? 'Reenvios' :
                               despesa.categoria.charAt(0).toUpperCase() + despesa.categoria.slice(1)} • {despesa.responsavel} • {despesa.data}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-red-600">
                              -R$ {despesa.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => excluirDespesa(despesa.id)}
                              className="border-gray-300 text-gray-700 hover:bg-gray-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-green-600">Receitas Recentes</CardTitle>
                </CardHeader>
                <CardContent>
                  {receitas.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">Nenhuma receita registrada</p>
                  ) : (
                    <div className="space-y-3">
                      {receitas.slice().reverse().slice(0, 10).map((receita) => (
                        <div key={receita.id} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{receita.descricao}</p>
                            <p className="text-sm text-gray-600">
                              {receita.fonte} • {receita.data}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-green-600">
                              +R$ {receita.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => excluirReceita(receita.id)}
                              className="border-gray-300 text-gray-700 hover:bg-gray-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Pedidos - Agora com informações dos pedidos */}
          <TabsContent value="pedidos" className="space-y-6">
            <Card className="bg-white border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900">Pedidos Disponíveis</CardTitle>
              </CardHeader>
              <CardContent>
                {pedidos.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Nenhum pedido cadastrado</p>
                ) : (
                  <div className="space-y-4">
                    {pedidos.map((pedido) => (
                      <div key={pedido.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div className="flex-1">
                              <p className="font-medium text-lg text-gray-900">{pedido.nome}</p>
                              <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-1">
                                {pedido.tamanho && <span>Tamanho: {pedido.tamanho}</span>}
                                {pedido.cliente && <span>Cliente: {pedido.cliente}</span>}
                                <span>Origem: {pedido.origem}</span>
                                <span className={`font-medium ${pedido.quantidade > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  Estoque: {pedido.quantidade}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-gray-900">R$ {pedido.precoVenda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                              <p className="text-sm text-gray-600">Custo: R$ {pedido.custo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                              <p className="text-sm font-medium text-green-600">
                                Lucro: R$ {pedido.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <Badge variant={pedido.quantidade > 0 ? "default" : "destructive"}>
                            {pedido.quantidade > 0 ? "Disponível" : "Sem Estoque"}
                          </Badge>
                          <Button 
                            variant="outline" 
                            size="sm"
                            disabled={pedido.quantidade === 0}
                            className="border-gray-300 text-gray-700 hover:bg-gray-50"
                          >
                            <ShoppingCart className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Resumo para Pedidos */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-blue-600">Pedidos Disponíveis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">
                      {pedidos.filter(p => p.quantidade > 0).length}
                    </p>
                    <p className="text-sm text-gray-600">pedidos em estoque</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-green-600">Valor Total Disponível</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">
                      R$ {pedidos
                        .filter(p => p.quantidade > 0)
                        .reduce((total, p) => total + (p.precoVenda * p.quantidade), 0)
                        .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-sm text-gray-600">em pedidos disponíveis</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-200">
                <CardHeader>
                  <CardTitle className="text-purple-600">Lucro Potencial</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">
                      R$ {pedidos
                        .filter(p => p.quantidade > 0)
                        .reduce((total, p) => total + (p.lucro * p.quantidade), 0)
                        .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-sm text-gray-600">lucro potencial total</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* DRE Mensal */}
          <TabsContent value="dre" className="space-y-6">
            <Card className="bg-white border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900 flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Demonstração do Resultado do Exercício (DRE) - Mensal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {/* Receitas */}
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h3 className="text-lg font-semibold text-green-700 mb-3">RECEITAS</h3>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-900">Receita Bruta</span>
                      <span className="text-xl font-bold text-green-600">
                        R$ {dre.receitasBrutas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <Separator className="bg-gray-300" />

                  {/* Despesas */}
                  <div className="p-4 bg-red-50 rounded-lg">
                    <h3 className="text-lg font-semibold text-red-700 mb-3">DESPESAS</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Despesas Operacionais</span>
                        <span className="text-red-600">
                          -R$ {dre.despesasOperacionais.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Marketing</span>
                        <span className="text-red-600">
                          -R$ {dre.despesasMarketing.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Pessoal</span>
                        <span className="text-red-600">
                          -R$ {dre.despesasPessoal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Impostos</span>
                        <span className="text-red-600">
                          -R$ {dre.impostos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Taxas de Importação</span>
                        <span className="text-red-600">
                          -R$ {dre.taxasImportacao.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Reenvios</span>
                        <span className="text-red-600">
                          -R$ {dre.reenvios.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Outras Despesas</span>
                        <span className="text-red-600">
                          -R$ {dre.outrasDesp.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <Separator className="bg-gray-400" />
                      <div className="flex justify-between items-center font-semibold">
                        <span className="text-gray-900">Total de Despesas</span>
                        <span className="text-xl text-red-600">
                          -R$ {dre.totalDespesas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Separator className="bg-gray-300" />

                  {/* Resultado */}
                  <div className={`p-6 rounded-lg ${dre.lucroLiquido >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-bold text-gray-900">LUCRO LÍQUIDO</h3>
                      <span className={`text-3xl font-bold ${dre.lucroLiquido >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {dre.lucroLiquido >= 0 ? '+' : ''}R$ {dre.lucroLiquido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      {dre.lucroLiquido >= 0 ? 'Resultado positivo no período' : 'Resultado negativo no período'}
                    </p>
                  </div>

                  {/* Indicadores */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-semibold text-blue-700 mb-2">Margem Líquida</h4>
                      <p className="text-2xl font-bold text-gray-900">
                        {dre.receitasBrutas > 0 ? ((dre.lucroLiquido / dre.receitasBrutas) * 100).toFixed(1) : '0.0'}%
                      </p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <h4 className="font-semibold text-purple-700 mb-2">Despesas/Receita</h4>
                      <p className="text-2xl font-bold text-gray-900">
                        {dre.receitasBrutas > 0 ? ((dre.totalDespesas / dre.receitasBrutas) * 100).toFixed(1) : '0.0'}%
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fluxo de Caixa */}
          <TabsContent value="fluxo" className="space-y-6">
            <Card className="bg-white border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900 flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Fluxo de Caixa - Mensal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Resumo do Fluxo */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-semibold text-green-700 mb-2">Total de Entradas</h4>
                    <p className="text-2xl font-bold text-green-600">
                      +R$ {fluxoCaixa.totalEntradas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <h4 className="font-semibold text-red-700 mb-2">Total de Saídas</h4>
                    <p className="text-2xl font-bold text-red-600">
                      -R$ {fluxoCaixa.totalSaidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className={`p-4 rounded-lg ${fluxoCaixa.saldoFinal >= 0 ? 'bg-blue-50' : 'bg-orange-50'}`}>
                    <h4 className={`font-semibold mb-2 ${fluxoCaixa.saldoFinal >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                      Saldo Final
                    </h4>
                    <p className={`text-2xl font-bold ${fluxoCaixa.saldoFinal >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                      {fluxoCaixa.saldoFinal >= 0 ? '+' : ''}R$ {fluxoCaixa.saldoFinal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>

                <Separator className="bg-gray-300" />

                {/* Movimentações Detalhadas */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Movimentações do Mês</h3>
                  {fluxoCaixa.movimentacoes.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">Nenhuma movimentação registrada</p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {fluxoCaixa.movimentacoes.map((mov) => (
                        <div 
                          key={mov.id} 
                          className={`flex justify-between items-center p-4 rounded-lg ${
                            mov.tipo === 'entrada' ? 'bg-green-50' : 'bg-red-50'
                          }`}
                        >
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{mov.descricao}</p>
                            <div className="flex gap-4 text-sm text-gray-600 mt-1">
                              <span>Categoria: {
                                mov.categoria === 'taxas-importacao' ? 'Taxas de Importação' : 
                                mov.categoria === 'reenvios' ? 'Reenvios' :
                                mov.categoria.charAt(0).toUpperCase() + mov.categoria.slice(1)
                              }</span>
                              <span>Data: {mov.data}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`text-lg font-bold ${
                              mov.tipo === 'entrada' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {mov.tipo === 'entrada' ? '+' : '-'}R$ {mov.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                            <p className="text-xs text-gray-500 mt-1">
                              {mov.tipo === 'entrada' ? 'Entrada' : 'Saída'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Análise do Fluxo */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-3">Análise do Fluxo de Caixa</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Status do Caixa:</p>
                      <p className={`font-medium ${fluxoCaixa.saldoFinal >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {fluxoCaixa.saldoFinal >= 0 ? 'Positivo' : 'Negativo'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Movimentações:</p>
                      <p className="font-medium text-gray-900">{fluxoCaixa.movimentacoes.length} registros</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Maior Entrada:</p>
                      <p className="font-medium text-green-600">
                        R$ {fluxoCaixa.movimentacoes
                          .filter(m => m.tipo === 'entrada')
                          .reduce((max, m) => m.valor > max ? m.valor : max, 0)
                          .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Maior Saída:</p>
                      <p className="font-medium text-red-600">
                        R$ {fluxoCaixa.movimentacoes
                          .filter(m => m.tipo === 'saida')
                          .reduce((max, m) => m.valor > max ? m.valor : max, 0)
                          .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}