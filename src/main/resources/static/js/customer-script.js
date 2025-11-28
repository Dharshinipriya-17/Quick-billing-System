document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById("customerModal");
    const btn = document.getElementById("addCustomerBtn");
    const span = document.getElementsByClassName("close")[0];
    const form = document.getElementById("customerForm");
    const tableBody = document.getElementById("customerTableBody");
    const searchInput = document.getElementById("searchInput");

    // Load customers
    fetchCustomers();

    // Modal Logic
    btn.onclick = function () { modal.style.display = "block"; }
    span.onclick = function () { modal.style.display = "none"; }
    window.onclick = function (event) { if (event.target == modal) modal.style.display = "none"; }

    // Search Logic
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value;
        if (term.length > 0) {
            fetch(`/api/customers/search?query=${term}`)
                .then(res => res.json())
                .then(data => renderTable(data));
        } else {
            fetchCustomers();
        }
    });

    // Handle Form Submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = {
            name: document.getElementById('name').value,
            phone: document.getElementById('phone').value,
            email: document.getElementById('email').value,
            gstin: document.getElementById('gstin').value,
            address: document.getElementById('address').value
        };

        fetch('/api/customers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        })
            .then(res => res.json())
            .then(data => {
                modal.style.display = "none";
                form.reset();
                fetchCustomers();
            })
            .catch(err => alert('Error saving customer'));
    });

    function fetchCustomers() {
        fetch('/api/customers')
            .then(res => res.json())
            .then(data => renderTable(data));
    }

    function renderTable(customers) {
        tableBody.innerHTML = '';
        customers.forEach(c => {
            const row = `
                <tr>
                    <td style="font-weight: 600;">${c.name}</td>
                    <td>${c.phone}</td>
                    <td>${c.email || '-'}</td>
                    <td>${c.gstin || '-'}</td>
                    <td>
                        <button class="icon-btn" onclick="deleteCustomer(${c.id})">
                            <i class="fa-solid fa-trash" style="color: #ef4444;"></i>
                        </button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    }

    window.deleteCustomer = function (id) {
        if (confirm('Delete this customer?')) {
            fetch(`/api/customers/${id}`, { method: 'DELETE' })
                .then(() => fetchCustomers());
        }
    }
});
