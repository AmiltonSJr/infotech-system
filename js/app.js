// Dados iniciais (simulando um banco de dados local)
let data = {
    produtos: [
        { id: 1, nome: 'Notebook Dell i5', categoria: 'Computadores', preco: 3500, estoque: 15 },
        { id: 2, nome: 'Mouse Gamer RGB', categoria: 'Periféricos', preco: 120, estoque: 50 },
        { id: 3, nome: 'Teclado Mecânico', categoria: 'Periféricos', preco: 450, estoque: 30 },
        { id: 4, nome: 'Monitor 24" Full HD', categoria: 'Monitores', preco: 899, estoque: 20 }
    ],
    clientes: [
        { id: 1, nome: 'João Silva', email: 'joao@email.com', telefone: '(11) 99999-1111', cidade: 'São Paulo' },
        { id: 2, nome: 'Maria Santos', email: 'maria@email.com', telefone: '(11) 98888-2222', cidade: 'Rio de Janeiro' },
        { id: 3, nome: 'Pedro Costa', email: 'pedro@email.com', telefone: '(11) 97777-3333', cidade: 'Belo Horizonte' }
    ],
    vendas: [
        { id: 1, cliente: 'João Silva', produto: 'Notebook Dell i5', valor: 3500, status: 'completed', data: '2024-01-15' },
        { id: 2, cliente: 'Maria Santos', produto: 'Mouse Gamer RGB', valor: 120, status: 'completed', data: '2024-01-16' },
        { id: 3, cliente: 'Pedro Costa', produto: 'Teclado Mecânico', valor: 450, status: 'pending', data: '2024-01-17' }
    ]
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    updateDate();
    loadDashboardData();
    
    // Carrega dados específicos da página
    const currentPage = window.location.pathname;
    
    if (currentPage.includes('produtos')) {
        loadProdutos();
        setupProdutoModal();
    } else if (currentPage.includes('clientes')) {
        loadClientes();
        setupClienteModal();
    } else if (currentPage.includes('vendas')) {
        loadVendas();
        setupVendaModal();
    } else if (currentPage.includes('relatorios')) {
        loadRelatorios();
    }
});

// Atualiza data atual
function updateDate() {
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateElement.textContent = new Date().toLocaleDateString('pt-BR', options);
    }
}

// Dashboard
function loadDashboardData() {
    const totalVendas = data.vendas.reduce((acc, v) => acc + v.valor, 0);
    const totalPedidos = data.vendas.length;
    const totalProdutos = data.produtos.length;
    const totalClientes = data.clientes.length;
    
    // Atualiza cards se existirem na página
    const elVendas = document.getElementById('totalVendas');
    const elPedidos = document.getElementById('totalPedidos');
    const elProdutos = document.getElementById('totalProdutos');
    const elClientes = document.getElementById('totalClientes');
    
    if (elVendas) elVendas.textContent = formatMoney(totalVendas);
    if (elPedidos) elPedidos.textContent = totalPedidos;
    if (elProdutos) elProdutos.textContent = totalProdutos;
    if (elClientes) elClientes.textContent = totalClientes;
    
    // Tabela de vendas recentes
    const recentSalesBody = document.getElementById('recentSalesBody');
    if (recentSalesBody) {
        const recentSales = [...data.vendas].reverse().slice(0, 5);
        recentSalesBody.innerHTML = recentSales.map(venda => `
            <tr>
                <td>#${venda.id}</td>
                <td>${venda.cliente}</td>
                <td>${venda.produto}</td>
                <td>${formatMoney(venda.valor)}</td>
                <td><span class="status ${venda.status}">${translateStatus(venda.status)}</span></td>
                <td>${formatDate(venda.data)}</td>
            </tr>
        `).join('');
    }
}

// Produtos
function loadProdutos() {
    const tbody = document.getElementById('produtosBody');
    if (tbody) {
        tbody.innerHTML = data.produtos.map(p => `
            <tr>
                <td>#${p.id}</td>
                <td>${p.nome}</td>
                <td>${p.categoria}</td>
                <td>${formatMoney(p.preco)}</td>
                <td>${p.estoque}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="editProduto(${p.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduto(${p.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
}

function setupProdutoModal() {
    const modal = document.getElementById('produtoModal');
    const btn = document.getElementById('btnNovoProduto');
    const close = document.querySelector('.close-btn');
    
    if (btn) {
        btn.onclick = () => {
            document.getElementById('produtoForm').reset();
            document.getElementById('produtoId').value = '';
            modal.classList.add('active');
        };
    }
    
    if (close) {
        close.onclick = () => modal.classList.remove('active');
    }
    
    // Fecha ao clicar fora
    window.onclick = (e) => {
        if (e.target === modal) modal.classList.remove('active');
    };
    
    // Salvar produto
    const form = document.getElementById('produtoForm');
    if (form) {
        form.onsubmit = (e) => {
            e.preventDefault();
            const id = document.getElementById('produtoId').value;
            const produto = {
                id: id ? parseInt(id) : Date.now(),
                nome: document.getElementById('nomeProduto').value,
                categoria: document.getElementById('categoriaProduto').value,
                preco: parseFloat(document.getElementById('precoProduto').value),
                estoque: parseInt(document.getElementById('estoqueProduto').value)
            };
            
            if (id) {
                const index = data.produtos.findIndex(p => p.id == id);
                data.produtos[index] = produto;
            } else {
                data.produtos.push(produto);
            }
            
            modal.classList.remove('active');
            loadProdutos();
            alert('Produto salvo com sucesso!');
        };
    }
}

function editProduto(id) {
    const produto = data.produtos.find(p => p.id === id);
    if (produto) {
        document.getElementById('produtoId').value = produto.id;
        document.getElementById('nomeProduto').value = produto.nome;
        document.getElementById('categoriaProduto').value = produto.categoria;
        document.getElementById('precoProduto').value = produto.preco;
        document.getElementById('estoqueProduto').value = produto.estoque;
        document.getElementById('produtoModal').classList.add('active');
    }
}

function deleteProduto(id) {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
        data.produtos = data.produtos.filter(p => p.id !== id);
        loadProdutos();
    }
}

// Clientes (similar a produtos)
function loadClientes() {
    const tbody = document.getElementById('clientesBody');
    if (tbody) {
        tbody.innerHTML = data.clientes.map(c => `
            <tr>
                <td>#${c.id}</td>
                <td>${c.nome}</td>
                <td>${c.email}</td>
                <td>${c.telefone}</td>
                <td>${c.cidade}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="editCliente(${c.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCliente(${c.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
}

function setupClienteModal() {
    const modal = document.getElementById('clienteModal');
    const btn = document.getElementById('btnNovoCliente');
    
    if (btn) {
        btn.onclick = () => {
            document.getElementById('clienteForm').reset();
            document.getElementById('clienteId').value = '';
            modal.classList.add('active');
        };
    }
    
    document.querySelector('#clienteModal .close-btn').onclick = () => {
        modal.classList.remove('active');
    };
    
    const form = document.getElementById('clienteForm');
    if (form) {
        form.onsubmit = (e) => {
            e.preventDefault();
            const id = document.getElementById('clienteId').value;
            const cliente = {
                id: id ? parseInt(id) : Date.now(),
                nome: document.getElementById('nomeCliente').value,
                email: document.getElementById('emailCliente').value,
                telefone: document.getElementById('telefoneCliente').value,
                cidade: document.getElementById('cidadeCliente').value
            };
            
            if (id) {
                const index = data.clientes.findIndex(c => c.id == id);
                data.clientes[index] = cliente;
            } else {
                data.clientes.push(cliente);
            }
            
            modal.classList.remove('active');
            loadClientes();
            alert('Cliente salvo com sucesso!');
        };
    }
}

function editCliente(id) {
    const cliente = data.clientes.find(c => c.id === id);
    if (cliente) {
        document.getElementById('clienteId').value = cliente.id;
        document.getElementById('nomeCliente').value = cliente.nome;
        document.getElementById('emailCliente').value = cliente.email;
        document.getElementById('telefoneCliente').value = cliente.telefone;
        document.getElementById('cidadeCliente').value = cliente.cidade;
        document.getElementById('clienteModal').classList.add('active');
    }
}

function deleteCliente(id) {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
        data.clientes = data.clientes.filter(c => c.id !== id);
        loadClientes();
    }
}

// Vendas
function loadVendas() {
    const tbody = document.getElementById('vendasBody');
    if (tbody) {
        tbody.innerHTML = data.vendas.map(v => `
            <tr>
                <td>#${v.id}</td>
                <td>${v.cliente}</td>
                <td>${v.produto}</td>
                <td>${formatMoney(v.valor)}</td>
                <td><span class="status ${v.status}">${translateStatus(v.status)}</span></td>
                <td>${formatDate(v.data)}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="viewVenda(${v.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
}

function setupVendaModal() {
    const modal = document.getElementById('vendaModal');
    const btn = document.getElementById('btnNovaVenda');
    
    // Preenche selects
    const selectCliente = document.getElementById('vendaCliente');
    const selectProduto = document.getElementById('vendaProduto');
    
    if (selectCliente) {
        selectCliente.innerHTML = '<option value="">Selecione...</option>' + 
            data.clientes.map(c => `<option value="${c.nome}">${c.nome}</option>`).join('');
    }
    
    if (selectProduto) {
        selectProduto.innerHTML = '<option value="">Selecione...</option>' + 
            data.produtos.map(p => `<option value="${p.nome}" data-preco="${p.preco}">${p.nome} - ${formatMoney(p.preco)}</option>`).join('');
        
        // Atualiza valor quando muda produto
        selectProduto.onchange = function() {
            const option = this.options[this.selectedIndex];
            const preco = option.getAttribute('data-preco');
            document.getElementById('vendaValor').value = preco || '';
        };
    }
    
    if (btn) {
        btn.onclick = () => {
            document.getElementById('vendaForm').reset();
            modal.classList.add('active');
        };
    }
    
    document.querySelector('#vendaModal .close-btn').onclick = () => {
        modal.classList.remove('active');
    };
    
    const form = document.getElementById('vendaForm');
    if (form) {
        form.onsubmit = (e) => {
            e.preventDefault();
            const venda = {
                id: Date.now(),
                cliente: document.getElementById('vendaCliente').value,
                produto: document.getElementById('vendaProduto').value,
                valor: parseFloat(document.getElementById('vendaValor').value),
                status: document.getElementById('vendaStatus').value,
                data: new Date().toISOString().split('T')[0]
            };
            
            data.vendas.push(venda);
            modal.classList.remove('active');
            loadVendas();
            alert('Venda registrada com sucesso!');
        };
    }
}

function viewVenda(id) {
    const venda = data.vendas.find(v => v.id === id);
    alert(`Detalhes da Venda #${venda.id}\n\nCliente: ${venda.cliente}\nProduto: ${venda.produto}\nValor: ${formatMoney(venda.valor)}\nStatus: ${translateStatus(venda.status)}\nData: ${formatDate(venda.data)}`);
}

// Relatórios
function loadRelatorios() {
    // Calcula estatísticas
    const totalVendas = data.vendas.reduce((acc, v) => acc + v.valor, 0);
    const vendasConcluidas = data.vendas.filter(v => v.status === 'completed').length;
    const vendasPendentes = data.vendas.filter(v => v.status === 'pending').length;
    const ticketMedio = totalVendas / (data.vendas.length || 1);
    
    // Atualiza cards
    const elTotal = document.getElementById('relTotalVendas');
    const elConcluidas = document.getElementById('relConcluidas');
    const elPendentes = document.getElementById('relPendentes');
    const elTicket = document.getElementById('relTicketMedio');
    
    if (elTotal) elTotal.textContent = formatMoney(totalVendas);
    if (elConcluidas) elConcluidas.textContent = vendasConcluidas;
    if (elPendentes) elPendentes.textContent = vendasPendentes;
    if (elTicket) elTicket.textContent = formatMoney(ticketMedio);
    
    // Tabela de vendas para relatório
    const tbody = document.getElementById('relVendasBody');
    if (tbody) {
        tbody.innerHTML = data.vendas.map(v => `
            <tr>
                <td>#${v.id}</td>
                <td>${v.cliente}</td>
                <td>${v.produto}</td>
                <td>${formatMoney(v.valor)}</td>
                <td><span class="status ${v.status}">${translateStatus(v.status)}</span></td>
                <td>${formatDate(v.data)}</td>
            </tr>
        `).join('');
    }
}

// Utilitários
function formatMoney(value) {
    return 'R$ ' + value.toFixed(2).replace('.', ',');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

function translateStatus(status) {
    const map = {
        'completed': 'Concluído',
        'pending': 'Pendente',
        'cancelled': 'Cancelado'
    };
    return map[status] || status;
}

// Busca genérica
function setupSearch(inputId, tableId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.addEventListener('input', function() {
            const term = this.value.toLowerCase();
            const rows = document.querySelectorAll(`#${tableId} tbody tr`);
            
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(term) ? '' : 'none';
            });
        });
    }
}