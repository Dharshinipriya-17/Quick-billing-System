document.addEventListener('DOMContentLoaded', () => {
    console.log('Billing App Loaded');

    const totalSalesEl = document.getElementById('totalSales');
    const invoiceCountEl = document.getElementById('invoiceCount');
    const lowStockEl = document.getElementById('lowStock');
    const recentInvoicesTable = document.getElementById('recentInvoicesTable');
    const dashboardSearch = document.getElementById('dashboardSearch');

    let allInvoices = [];

    // Only run if we are on the dashboard (elements exist)
    if (totalSalesEl && recentInvoicesTable) {
        loadDashboardData();
        initDashboardChart();
    }

    function initDashboardChart() {
        const ctx = document.getElementById('dashboardChart');
        if (ctx) {
            fetch('/api/dashboard/sales-chart')
                .then(res => res.json())
                .then(data => {
                    // Sort data by date
                    data.sort((a, b) => new Date(a.date) - new Date(b.date));

                    const labels = data.map(item => new Date(item.date).toLocaleDateString('en-IN', { weekday: 'short' }));
                    const values = data.map(item => item.total);

                    new Chart(ctx, {
                        type: 'line',
                        data: {
                            labels: labels,
                            datasets: [{
                                label: 'Sales',
                                data: values,
                                borderColor: '#6366f1',
                                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                                tension: 0.4,
                                fill: true
                            }]
                        },
                        options: {
                            responsive: true,
                            plugins: { legend: { display: false } },
                            scales: {
                                y: { beginAtZero: true, grid: { display: false } },
                                x: { grid: { display: false } }
                            }
                        }
                    });
                })
                .catch(err => console.error('Error loading chart data:', err));
        }
    }

    function loadDashboardData() {
        // Fetch Stats
        fetch('/api/dashboard/stats')
            .then(res => res.json())
            .then(data => {
                totalSalesEl.innerText = '₹ ' + data.totalSales.toLocaleString('en-IN');
                invoiceCountEl.innerText = data.invoiceCount;
                lowStockEl.innerText = data.lowStockCount;
            });

        // Fetch Invoices
        fetch('/api/invoices')
            .then(res => res.json())
            .then(data => {
                allInvoices = data;
                renderInvoices(allInvoices.slice(-5).reverse()); // Show last 5 by default
            });
    }

    function renderInvoices(invoices) {
        recentInvoicesTable.innerHTML = '';
        if (invoices.length === 0) {
            recentInvoicesTable.innerHTML = '<tr><td colspan="5" style="text-align:center;">No invoices found</td></tr>';
            return;
        }

        invoices.forEach(inv => {
            const row = `
                <tr>
                    <td>${inv.customerName}</td>
                    <td>₹ ${inv.grandTotal.toFixed(2)}</td>
                    <td>
                        <button class="btn btn-primary" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;" onclick="window.location.href='print-invoice.html?id=${inv.id}'">
                            View
                        </button>
                    </td>
                </tr>
            `;
            recentInvoicesTable.innerHTML += row;
        });
    }

    // Search Logic for Dashboard
    if (dashboardSearch) {
        dashboardSearch.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            if (term.length === 0) {
                renderInvoices(allInvoices.slice(-5).reverse());
            } else {
                const filtered = allInvoices.filter(inv =>
                    inv.invoiceNumber.toLowerCase().includes(term) ||
                    inv.customerName.toLowerCase().includes(term)
                );
                renderInvoices(filtered);
            }
        });
    }

    // Sidebar navigation active state toggle
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            if (item.getAttribute('href') === '#') {
                e.preventDefault();
            }
        });
    });
});
