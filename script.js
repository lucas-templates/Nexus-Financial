// Nexus Financial Portfolio Simulator
document.addEventListener('DOMContentLoaded', function() {
    // Initialize charts
    initializeHeroChart();
    initializeSimulator();
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Hero Chart (Static performance chart)
function initializeHeroChart() {
    const ctx = document.getElementById('heroChart');
    if (!ctx) return;
    
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Portfolio Value',
                data: [100000, 102500, 101800, 105200, 107800, 104500, 108900, 112300, 109800, 115600, 118200, 127450],
                borderColor: '#00C853',
                backgroundColor: 'rgba(0, 200, 83, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#00C853',
                pointBorderColor: '#00C853',
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        color: '#666'
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        color: '#666',
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            },
            elements: {
                point: {
                    hoverBackgroundColor: '#00C853'
                }
            }
        }
    });
}

// Portfolio Simulator
function initializeSimulator() {
    const simulateBtn = document.getElementById('simulateBtn');
    const initialInvestmentInput = document.getElementById('initialInvestment');
    const timeHorizonSelect = document.getElementById('timeHorizon');
    const riskLevelSelect = document.getElementById('riskLevel');
    const simulatorChart = document.getElementById('simulatorChart');
    const simulatorResults = document.getElementById('simulatorResults');
    const projectedValueSpan = document.getElementById('projectedValue');
    const totalGrowthSpan = document.getElementById('totalGrowth');
    
    let simulatorChartInstance = null;
    
    // Risk level configurations
    const riskConfigs = {
        conservative: {
            annualReturn: 0.06,
            volatility: 0.08,
            color: '#4CAF50'
        },
        moderate: {
            annualReturn: 0.08,
            volatility: 0.12,
            color: '#00C853'
        },
        aggressive: {
            annualReturn: 0.10,
            volatility: 0.18,
            color: '#FF9800'
        }
    };
    
    // Generate realistic portfolio data
    function generatePortfolioData(initialAmount, years, riskLevel) {
        const config = riskConfigs[riskLevel];
        const monthlyReturn = config.annualReturn / 12;
        const monthlyVolatility = config.volatility / Math.sqrt(12);
        
        const data = [];
        const labels = [];
        let currentValue = initialAmount;
        
        for (let year = 0; year <= years; year++) {
            for (let month = 0; month < 12; month++) {
                if (year === 0 && month === 0) {
                    data.push(initialAmount);
                } else {
                    // Add some realistic market volatility
                    const randomFactor = (Math.random() - 0.5) * monthlyVolatility;
                    const monthlyGrowth = monthlyReturn + randomFactor;
                    currentValue = currentValue * (1 + monthlyGrowth);
                    data.push(Math.max(currentValue, initialAmount * 0.5)); // Prevent unrealistic losses
                }
                
                if (month === 0) {
                    labels.push(`Year ${year + 1}`);
                } else {
                    labels.push('');
                }
            }
        }
        
        return { data, labels: labels.filter((label, index) => index % 12 === 0) };
    }
    
    // Create simulator chart
    function createSimulatorChart(initialAmount, years, riskLevel) {
        const config = riskConfigs[riskLevel];
        const portfolioData = generatePortfolioData(initialAmount, years, riskLevel);
        
        if (simulatorChartInstance) {
            simulatorChartInstance.destroy();
        }
        
        simulatorChartInstance = new Chart(simulatorChart, {
            type: 'line',
            data: {
                labels: portfolioData.labels,
                datasets: [{
                    label: 'Projected Portfolio Value',
                    data: portfolioData.data.filter((_, index) => index % 12 === 0),
                    borderColor: config.color,
                    backgroundColor: config.color + '20',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: config.color,
                    pointBorderColor: config.color,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            color: '#666'
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            color: '#666',
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                },
                elements: {
                    point: {
                        hoverBackgroundColor: config.color
                    }
                }
            }
        });
        
        return portfolioData.data[portfolioData.data.length - 1];
    }
    
    // Update results display
    function updateResults(initialAmount, finalAmount) {
        const totalGrowth = finalAmount - initialAmount;
        const growthPercentage = ((finalAmount - initialAmount) / initialAmount * 100).toFixed(1);
        
        projectedValueSpan.textContent = '$' + finalAmount.toLocaleString();
        totalGrowthSpan.textContent = `$${totalGrowth.toLocaleString()} (+${growthPercentage}%)`;
        
        simulatorResults.style.display = 'block';
    }
    
    // Simulate button click handler
    simulateBtn.addEventListener('click', function() {
        const initialAmount = parseFloat(initialInvestmentInput.value) || 10000;
        const years = parseInt(timeHorizonSelect.value) || 10;
        const riskLevel = riskLevelSelect.value || 'moderate';
        
        if (initialAmount < 1000) {
            alert('Minimum initial investment is $1,000');
            return;
        }
        
        if (initialAmount > 1000000) {
            alert('Maximum initial investment is $1,000,000');
            return;
        }
        
        // Add loading state
        simulateBtn.textContent = 'Simulating...';
        simulateBtn.disabled = true;
        
        // Simulate processing time
        setTimeout(() => {
            const finalAmount = createSimulatorChart(initialAmount, years, riskLevel);
            updateResults(initialAmount, finalAmount);
            
            simulateBtn.textContent = 'Simulate Growth';
            simulateBtn.disabled = false;
        }, 1000);
    });
    
    // Auto-simulate on page load with default values
    setTimeout(() => {
        const initialAmount = parseFloat(initialInvestmentInput.value) || 10000;
        const years = parseInt(timeHorizonSelect.value) || 10;
        const riskLevel = riskLevelSelect.value || 'moderate';
        
        const finalAmount = createSimulatorChart(initialAmount, years, riskLevel);
        updateResults(initialAmount, finalAmount);
    }, 500);
    
    // Real-time updates on input change
    [initialInvestmentInput, timeHorizonSelect, riskLevelSelect].forEach(element => {
        element.addEventListener('change', function() {
            const initialAmount = parseFloat(initialInvestmentInput.value) || 10000;
            const years = parseInt(timeHorizonSelect.value) || 10;
            const riskLevel = riskLevelSelect.value || 'moderate';
            
            if (initialAmount >= 1000 && initialAmount <= 1000000) {
                const finalAmount = createSimulatorChart(initialAmount, years, riskLevel);
                updateResults(initialAmount, finalAmount);
            }
        });
    });
}

// Add some interactive animations
function addScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.step-card, .testimonial-card, .fee-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Initialize scroll animations when DOM is loaded
document.addEventListener('DOMContentLoaded', addScrollAnimations);

// Add number formatting for inputs
document.addEventListener('DOMContentLoaded', function() {
    const investmentInput = document.getElementById('initialInvestment');
    if (investmentInput) {
        investmentInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/[^0-9]/g, '');
            if (value) {
                e.target.value = parseInt(value);
            }
        });
    }
});
