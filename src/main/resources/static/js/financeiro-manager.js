/**
 * Gerenciador de Dados Financeiros
 * Responsável por carregar e gerenciar os valores de saldo, lançamentos futuros e ganhos totais
 */

class FinanceiroManager {
    constructor() {
        this.apiUrl = '/api/financeiro';
        this.dados = {
            saldoDisponivel: 0,
            lancamentosFuturos: 0,
            ganhosTotaisAno: 0,
            ganhosTotaisMes: 0,
            totalTransacoes: 0
        };
    }

    /**
     * Carrega dados financeiros da API
     */
    async carregarDados() {
        try {
            const response = await fetch(this.apiUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include'
            });

            if (!response.ok) {
                console.warn('Erro ao carregar dados financeiros, usando valores padrão');
                this.usarValoresPadrao();
                return;
            }

            const data = await response.json();
            this.dados = {
                saldoDisponivel: data.saldoDisponivel || 0,
                lancamentosFuturos: data.lancamentosFuturos || 0,
                ganhosTotaisAno: data.ganhosTotaisAno || 0,
                ganhosTotaisMes: data.ganhosTotaisMes || 0,
                totalTransacoes: data.totalTransacoes || 0
            };

            this.atualizarUI();
        } catch (error) {
            console.error('Erro ao carregar dados financeiros:', error);
            this.usarValoresPadrao();
        }
    }

    /**
     * Define valores padrão de exemplo
     */
    usarValoresPadrao() {
        this.dados = {
            saldoDisponivel: 1250.00,
            lancamentosFuturos: 800.00,
            ganhosTotaisAno: 14890.00,
            ganhosTotaisMes: 2340.50,
            totalTransacoes: 42
        };
        this.atualizarUI();
    }

    /**
     * Atualiza a interface com os dados carregados
     */
    atualizarUI() {
        // Atualizar Saldo Disponível
        const saldoDashboard = document.getElementById('saldo-dashboard');
        if (saldoDashboard) {
            saldoDashboard.textContent = this.formatarMoeda(this.dados.saldoDisponivel);
        }

        // Atualizar Lançamentos Futuros
        const lancamentosFuturos = document.querySelector('[data-finance="lancamentos-futuros"]');
        if (lancamentosFuturos) {
            lancamentosFuturos.textContent = this.formatarMoeda(this.dados.lancamentosFuturos);
        }

        // Atualizar Ganhos Totais
        const ganhosTotais = document.querySelector('[data-finance="ganhos-totais"]');
        if (ganhosTotais) {
            ganhosTotais.textContent = this.formatarMoeda(this.dados.ganhosTotaisAno);
        }

        // Atualizar Ganhos do Mês
        const ganhosMes = document.querySelector('[data-finance="ganhos-mes"]');
        if (ganhosMes) {
            ganhosMes.textContent = this.formatarMoeda(this.dados.ganhosTotaisMes);
        }

        // Atualizar Carteira no Header (se existir)
        const clientWallet = document.getElementById('clientWalletBalance');
        if (clientWallet) {
            clientWallet.textContent = this.formatarMoeda(this.dados.saldoDisponivel);
        }
    }

    /**
     * Formata valores numéricos para formato de moeda brasileira
     */
    formatarMoeda(valor) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor);
    }

    /**
     * Atualiza o saldo via API
     */
    async atualizarSaldo(novoSaldo) {
        try {
            const response = await fetch(`${this.apiUrl}/saldo`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    saldoDisponivel: parseFloat(novoSaldo),
                    lancamentosFuturos: this.dados.lancamentosFuturos
                })
            });

            if (!response.ok) {
                throw new Error('Erro ao atualizar saldo');
            }

            const data = await response.json();
            this.dados.saldoDisponivel = data.saldoDisponivel;
            this.atualizarUI();
            
            showToast('Saldo atualizado com sucesso!', 'success');
            return true;
        } catch (error) {
            console.error('Erro ao atualizar saldo:', error);
            showToast('Erro ao atualizar saldo', 'error');
            return false;
        }
    }

    /**
     * Abre modal para adicionar valores ao saldo
     */
    abrirModalAdicionarSaldo() {
        const html = `
            <div class="modal-overlay" id="modalAdicionarSaldo" onclick="if(event.target.id === 'modalAdicionarSaldo') financeiroManager.fecharModal('modalAdicionarSaldo')">
                <div class="modal-content" style="max-width: 500px;">
                    <button class="close-modal" onclick="financeiroManager.fecharModal('modalAdicionarSaldo')">×</button>
                    <h2 style="color: white; margin-bottom: 24px;">Adicionar Saldo Disponível</h2>
                    
                    <div style="background: var(--card-bg); border-radius: 16px; padding: 20px; margin-bottom: 24px; border: 1px solid var(--border-color);">
                        <p style="color: var(--text-gray); font-size: 14px; margin-bottom: 12px;">Saldo atual:</p>
                        <p style="color: white; font-size: 28px; font-weight: 900; margin-bottom: 24px;">${this.formatarMoeda(this.dados.saldoDisponivel)}</p>
                        
                        <label style="display: block; color: var(--text-gray); font-size: 12px; font-weight: 800; text-transform: uppercase; margin-bottom: 8px;">Novo valor</label>
                        <div style="display: flex; gap: 8px; margin-bottom: 16px;">
                            <span style="color: white; font-weight: 700; padding: 14px 16px; background: var(--bg-dark); border-radius: 10px;">R$</span>
                            <input type="number" id="novoSaldoInput" placeholder="0.00" step="0.01" style="flex: 1; padding: 14px 16px; background: var(--bg-dark); border: 1px solid var(--border-color); color: white; border-radius: 10px; font-size: 14px; outline: none;" />
                        </div>
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-bottom: 24px;">
                            <button onclick="financeiroManager.adicionarValorRapido(100)" style="background: rgba(29, 161, 242, 0.1); color: var(--primary-blue); border: 1px solid rgba(29, 161, 242, 0.3); padding: 10px; border-radius: 8px; font-weight: 700; cursor: pointer; transition: 0.3s;">+ R$ 100</button>
                            <button onclick="financeiroManager.adicionarValorRapido(500)" style="background: rgba(46, 204, 113, 0.1); color: var(--success-green); border: 1px solid rgba(46, 204, 113, 0.3); padding: 10px; border-radius: 8px; font-weight: 700; cursor: pointer; transition: 0.3s;">+ R$ 500</button>
                            <button onclick="financeiroManager.adicionarValorRapido(1000)" style="background: rgba(138, 63, 252, 0.1); color: var(--tech-purple); border: 1px solid rgba(138, 63, 252, 0.3); padding: 10px; border-radius: 8px; font-weight: 700; cursor: pointer; transition: 0.3s;">+ R$ 1000</button>
                        </div>
                    </div>

                    <div style="display: flex; gap: 12px;">
                        <button onclick="financeiroManager.fecharModal('modalAdicionarSaldo')" style="flex: 1; background: var(--bg-dark); color: white; border: 1px solid var(--border-color); padding: 14px; border-radius: 10px; font-weight: 700; cursor: pointer;">Cancelar</button>
                        <button onclick="financeiroManager.confirmarNovoSaldo()" style="flex: 1; background: var(--primary-blue); color: white; border: none; padding: 14px; border-radius: 10px; font-weight: 700; cursor: pointer;">Confirmar</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', html);
        document.getElementById('modalAdicionarSaldo').style.display = 'flex';
    }

    /**
     * Adiciona um valor rápido ao input
     */
    adicionarValorRapido(valor) {
        const input = document.getElementById('novoSaldoInput');
        const valorAtual = parseFloat(input.value) || 0;
        input.value = (valorAtual + valor).toFixed(2);
    }

    /**
     * Confirma e salva o novo saldo
     */
    async confirmarNovoSaldo() {
        const input = document.getElementById('novoSaldoInput');
        const novoValor = parseFloat(input.value);

        if (isNaN(novoValor) || novoValor < 0) {
            showToast('Por favor, insira um valor válido', 'error');
            return;
        }

        await this.atualizarSaldo(novoValor);
        this.fecharModal('modalAdicionarSaldo');
    }

    /**
     * Fecha um modal
     */
    fecharModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.remove();
        }
    }
}

// Instância global do gerenciador
let financeiroManager = new FinanceiroManager();

// Carrega dados ao inicializar a página
document.addEventListener('DOMContentLoaded', () => {
    financeiroManager.carregarDados();
});
