// Configurações e variáveis globais
let chart = null;
let simulationData = {
  years: [],
  investedValues: [],
  totalValues: []
};

// Inicialização quando o documento estiver pronto
document.addEventListener('DOMContentLoaded', function() {
  // Inicializar tema
  initTema();
  
  // Inicializar formulários e eventos
  initFormularios();
  
  // Executar simulação inicial
  runSimulation();
});

// Inicialização do tema
function initTema() {
  const botaoTema = document.getElementById('themeToggle');
  const temaAtual = localStorage.getItem('tema') || 'claro';
  
  // Aplicar tema salvo
  document.documentElement.setAttribute('data-theme', temaAtual === 'escuro' ? 'dark' : 'light');
  atualizarIconeTema(temaAtual);
  
  // Evento de alteração de tema
  botaoTema.addEventListener('click', function() {
    const temaAtual = document.documentElement.getAttribute('data-theme');
    const novoTema = temaAtual === 'light' ? 'dark' : 'light';
    const novoTemaTexto = novoTema === 'dark' ? 'escuro' : 'claro';
    
    document.documentElement.setAttribute('data-theme', novoTema);
    localStorage.setItem('tema', novoTemaTexto);
    atualizarIconeTema(novoTemaTexto);
    
    // Atualizar gráfico com novo tema
    updateChartTheme();
    
    // Mostrar notificação
    mostrarToast(`Tema ${novoTemaTexto} ativado`, 'info');
  });
}

// Atualizar ícone do tema
function atualizarIconeTema(tema) {
  const icone = document.querySelector('#themeToggle i');
  if (tema === 'escuro') {
    icone.className = 'fas fa-sun';
  } else {
    icone.className = 'fas fa-moon';
  }
}

// Inicialização de formulários e eventos
function initFormularios() {
  // Sincronizar sliders com inputs
  document.getElementById('interestRateSlider').addEventListener('input', function() {
    document.getElementById('interestRate').value = this.value;
    runSimulation();
  });
  
  document.getElementById('interestRate').addEventListener('input', function() {
    document.getElementById('interestRateSlider').value = this.value;
    runSimulation();
  });
  
  document.getElementById('periodSlider').addEventListener('input', function() {
    document.getElementById('investmentPeriod').value = this.value;
    runSimulation();
  });
  
  document.getElementById('investmentPeriod').addEventListener('input', function() {
    document.getElementById('periodSlider').value = this.value;
    runSimulation();
  });
  
  // Eventos para inputs numéricos
  const numericInputs = [
    'initialInvestment',
    'periodicContribution',
    'interestRate',
    'investmentPeriod'
  ];
  
  numericInputs.forEach(id => {
    document.getElementById(id).addEventListener('change', runSimulation);
  });
  
  // Evento para opções de periodicidade
  const radioButtons = document.querySelectorAll('input[name="contributionFrequency"]');
  radioButtons.forEach(radio => {
    radio.addEventListener('change', runSimulation);
  });
  
  // Botão de cálculo
  document.getElementById('calculateBtn').addEventListener('click', runSimulation);
  
  // Botão de reset
  document.getElementById('investmentForm').addEventListener('reset', function() {
    setTimeout(runSimulation, 10); // Pequeno delay para garantir que os valores foram resetados
  });
  
  // Botão de toggle da tabela
  document.getElementById('toggleTableBtn').addEventListener('click', toggleTable);
}

// Alternar visibilidade da tabela
function toggleTable() {
  const tableContainer = document.getElementById('tableContainer');
  const toggleBtn = document.getElementById('toggleTableBtn');
  const isVisible = tableContainer.style.display !== 'none';
  
  if (isVisible) {
    tableContainer.style.display = 'none';
    toggleBtn.innerHTML = '<i class="fas fa-chevron-down"></i> Mostrar Detalhes';
  } else {
    tableContainer.style.display = 'block';
    toggleBtn.innerHTML = '<i class="fas fa-chevron-up"></i> Ocultar Detalhes';
  }
}

// Executar simulação
function runSimulation() {
  // Obter valores do formulário
  const initialInvestment = parseFloat(document.getElementById('initialInvestment').value) || 0;
  const periodicContribution = parseFloat(document.getElementById('periodicContribution').value) || 0;
  const interestRate = parseFloat(document.getElementById('interestRate').value) || 0;
  const investmentPeriod = parseInt(document.getElementById('investmentPeriod').value) || 1;
  const isMonthly = document.querySelector('input[name="contributionFrequency"]:checked').value === 'monthly';
  
  // Validar valores
  if (initialInvestment < 0 || periodicContribution < 0 || interestRate < 0 || investmentPeriod < 1) {
    mostrarToast('Por favor, insira valores válidos', 'error');
    return;
  }
  
  // Calcular resultados
  const results = calculateInvestment(initialInvestment, periodicContribution, interestRate, investmentPeriod, isMonthly);
  
  // Atualizar interface
  updateResults(results);
  
  // Atualizar gráfico
  updateChart(results);
  
  // Atualizar tabela
  updateTable(results);
}

// Calcular investimento
function calculateInvestment(initialInvestment, periodicContribution, interestRate, years, isMonthly) {
  // Converter taxa de juros para decimal
  const rate = interestRate / 100;
  
  // Arrays para armazenar dados da evolução
  const yearlyData = [];
  
  // Valores iniciais
  let currentValue = initialInvestment;
  let totalInvested = initialInvestment;
  let yearlyContribution = isMonthly ? periodicContribution * 12 : periodicContribution;
  
  // Calcular evolução ano a ano
  for (let year = 0; year <= years; year++) {
    // No ano 0, apenas o investimento inicial
    if (year === 0) {
      yearlyData.push({
        year,
        investedValue: initialInvestment,
        yearInterest: 0,
        totalValue: initialInvestment
      });
      continue;
    }
    
    // Calcular juros do ano
    const interestEarned = currentValue * rate;
    
    // Adicionar contribuição periódica
    totalInvested += yearlyContribution;
    
    // Atualizar valor atual
    currentValue = currentValue + interestEarned + yearlyContribution;
    
    // Armazenar dados do ano
    yearlyData.push({
      year,
      investedValue: totalInvested,
      yearInterest: interestEarned,
      totalValue: currentValue
    });
  }
  
  // Calcular valores finais
  const finalValue = yearlyData[years].totalValue;
  const totalInterest = finalValue - totalInvested;
  
  return {
    initialInvestment,
    periodicContribution,
    isMonthly,
    interestRate,
    years,
    finalValue,
    totalInvested,
    totalInterest,
    yearlyData
  };
}

// Atualizar resultados na interface
function updateResults(results) {
  // Formatar valores para exibição
  document.getElementById('finalValue').textContent = formatCurrency(results.finalValue);
  document.getElementById('totalInvested').textContent = formatCurrency(results.totalInvested);
  document.getElementById('totalInterest').textContent = formatCurrency(results.totalInterest);
}

// Atualizar gráfico
function updateChart(results) {
  // Preparar dados para o gráfico
  simulationData.years = results.yearlyData.map(data => `Ano ${data.year}`);
  simulationData.investedValues = results.yearlyData.map(data => data.investedValue);
  simulationData.totalValues = results.yearlyData.map(data => data.totalValue);
  
  // Verificar se o gráfico já existe
  if (chart) {
    // Atualizar dados do gráfico existente
    chart.data.labels = simulationData.years;
    chart.data.datasets[0].data = simulationData.investedValues;
    chart.data.datasets[1].data = simulationData.totalValues;
    chart.update();
  } else {
    // Criar novo gráfico
    createChart();
  }
}

// Criar gráfico
function createChart() {
  const ctx = document.getElementById('investmentChart').getContext('2d');
  
  // Determinar cores com base no tema atual
  const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDarkTheme ? '#f8f9fa' : '#212529';
  const gridColor = isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  
  // Configurações do gráfico
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: simulationData.years,
      datasets: [
        {
          label: 'Valor Investido',
          data: simulationData.investedValues,
          backgroundColor: 'rgba(23, 162, 184, 0.2)',
          borderColor: 'rgba(23, 162, 184, 1)',
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: 'rgba(23, 162, 184, 1)',
          tension: 0.4
        },
        {
          label: 'Valor Total',
          data: simulationData.totalValues,
          backgroundColor: 'rgba(40, 167, 69, 0.2)',
          borderColor: 'rgba(40, 167, 69, 1)',
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: 'rgba(40, 167, 69, 1)',
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          mode: 'index',
          intersect: false,
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${formatCurrency(context.raw)}`;
            }
          }
        },
        legend: {
          position: 'top',
          labels: {
            color: textColor,
            font: {
              family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
              size: 12
            },
            padding: 20
          }
        }
      },
      scales: {
        x: {
          grid: {
            color: gridColor
          },
          ticks: {
            color: textColor
          }
        },
        y: {
          grid: {
            color: gridColor
          },
          ticks: {
            color: textColor,
            callback: function(value) {
              return formatCurrency(value, true);
            }
          }
        }
      },
      animation: {
        duration: 1000,
        easing: 'easeOutQuart'
      }
    }
  });
}

// Atualizar tema do gráfico
function updateChartTheme() {
  if (!chart) return;
  
  const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDarkTheme ? '#f8f9fa' : '#212529';
  const gridColor = isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  
  chart.options.scales.x.grid.color = gridColor;
  chart.options.scales.y.grid.color = gridColor;
  chart.options.scales.x.ticks.color = textColor;
  chart.options.scales.y.ticks.color = textColor;
  chart.options.plugins.legend.labels.color = textColor;
  
  chart.update();
}

// Atualizar tabela de evolução
function updateTable(results) {
  const tableBody = document.getElementById('tableBody');
  tableBody.innerHTML = '';
  
  results.yearlyData.forEach(data => {
    const row = document.createElement('tr');
    
    row.innerHTML = `
      <td>${data.year}</td>
      <td>${formatCurrency(data.investedValue)}</td>
      <td>${formatCurrency(data.yearInterest)}</td>
      <td>${formatCurrency(data.totalValue)}</td>
    `;
    
    tableBody.appendChild(row);
  });
}

// Formatar valor para moeda
function formatCurrency(value, compact = false) {
  const formatter = new Intl.NumberFormat('pt-PT', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  
  if (compact && value >= 1000) {
    if (value >= 1000000) {
      return formatter.format((value / 1000000).toFixed(1)) + 'M';
    } else {
      return formatter.format((value / 1000).toFixed(1)) + 'K';
    }
  }
  
  return formatter.format(value);
}

// Mostrar notificação toast
function mostrarToast(mensagem, tipo = 'info') {
  const toastContainer = document.getElementById('toast-container');
  const toast = document.createElement('div');
  
  toast.className = `toast ${tipo}`;
  
  let icone;
  switch (tipo) {
    case 'success':
      icone = '<i class="fas fa-check-circle"></i>';
      break;
    case 'error':
      icone = '<i class="fas fa-exclamation-circle"></i>';
      break;
    case 'warning':
      icone = '<i class="fas fa-exclamation-triangle"></i>';
      break;
    default:
      icone = '<i class="fas fa-info-circle"></i>';
  }
  
  toast.innerHTML = `
    ${icone}
    <span>${mensagem}</span>
    <div class="toast-progress"></div>
  `;
  
  toastContainer.appendChild(toast);
  
  // Remover após 5 segundos
  setTimeout(() => {
    toast.remove();
  }, 5000);
}
