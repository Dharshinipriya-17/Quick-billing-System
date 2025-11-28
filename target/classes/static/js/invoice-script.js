document.addEventListener('DOMContentLoaded', () => {
    let cart = [];
    let products = [];

    const productGrid = document.getElementById('productGrid');
    const billItems = document.getElementById('billItems');
    const subTotalEl = document.getElementById('subTotal');
    const taxTotalEl = document.getElementById('taxTotal');
    const grandTotalEl = document.getElementById('grandTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const searchInput = document.getElementById('productSearch');
    const customerNameInput = document.getElementById('customerName');
    const customerPhoneInput = document.getElementById('customerPhone');
    const customerList = document.getElementById('customerList');

    let allCustomers = [];

    // Load Products
    fetch('/api/products')
        .then(res => res.json())
        .then(data => {
            products = data;
            renderProducts(products);
        });

    // Load Customers for Search
    fetch('/api/customers')
        .then(res => res.json())
        .then(data => {
            allCustomers = data;
            populateCustomerList(allCustomers);
        });

    function populateCustomerList(customers) {
        customerList.innerHTML = '';
        customers.forEach(c => {
            const option = document.createElement('option');
            option.value = c.name;
            option.dataset.phone = c.phone; // Store phone in data attribute (not directly accessible in datalist option but useful for reference logic)
            customerList.appendChild(option);
        });
    }

    // Auto-fill Phone on Customer Select
    customerNameInput.addEventListener('input', (e) => {
        const val = e.target.value;
        const customer = allCustomers.find(c => c.name === val);
        if (customer) {
            customerPhoneInput.value = customer.phone;
        }
    });

    // Search Filter
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = products.filter(p => p.name.toLowerCase().includes(term));
        renderProducts(filtered);
    });

    function renderProducts(list) {
        productGrid.innerHTML = '';
        list.forEach(p => {
            const card = document.createElement('div');
            card.className = 'product-card';
            // Add visual feedback class
            card.style.cursor = 'pointer';
            card.style.transition = 'transform 0.1s, border-color 0.1s';

            card.innerHTML = `
                <div class="product-name" style="font-weight: 600; margin-bottom: 0.25rem;">${p.name}</div>
                <div class="product-price" style="color: var(--primary-color); font-weight: 700;">₹ ${p.sellingPrice}</div>
                <div style="font-size: 0.8rem; color: #666;">Stock: ${p.stockQuantity}</div>
            `;

            card.onclick = () => {
                addToCart(p);
                // Visual feedback
                card.style.transform = 'scale(0.95)';
                card.style.borderColor = 'var(--primary-color)';
                setTimeout(() => {
                    card.style.transform = 'scale(1)';
                    card.style.borderColor = 'var(--border-color)';
                }, 100);
            };

            productGrid.appendChild(card);
        });
    }

    function addToCart(product) {
        if (product.stockQuantity <= 0) {
            alert('Out of Stock!');
            return;
        }

        const existing = cart.find(item => item.product.id === product.id);
        if (existing) {
            if (existing.qty < product.stockQuantity) {
                existing.qty++;
            } else {
                alert('Max stock reached!');
            }
        } else {
            cart.push({ product: product, qty: 1 });
        }
        renderCart();
    }

    function renderCart() {
        billItems.innerHTML = '';
        let subTotal = 0;
        let tax = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.product.sellingPrice * item.qty;
            const itemTax = (itemTotal * (item.product.taxRate || 0)) / 100;

            subTotal += itemTotal;
            tax += itemTax;

            const row = document.createElement('div');
            row.className = 'bill-item';
            row.innerHTML = `
                <div>
                    <div style="font-weight: 500;">${item.product.name}</div>
                    <div style="font-size: 0.8rem; color: #666;">₹ ${item.product.sellingPrice} x ${item.qty}</div>
                </div>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="font-weight: 600;">₹ ${itemTotal.toFixed(2)}</div>
                    <i class="fa-solid fa-xmark" style="cursor: pointer; color: #ef4444;" onclick="removeFromCart(${index})"></i>
                </div>
            `;
            billItems.appendChild(row);
        });

        subTotalEl.innerText = `₹ ${subTotal.toFixed(2)}`;
        taxTotalEl.innerText = `₹ ${tax.toFixed(2)}`;
        grandTotalEl.innerText = `₹ ${(subTotal + tax).toFixed(2)}`;

        // Expose remove function
        window.removeFromCart = (index) => {
            cart.splice(index, 1);
            renderCart();
        };
    }

    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Cart is empty!');
            return;
        }

        const customerName = document.getElementById('customerName').value;
        const customerPhone = document.getElementById('customerPhone').value;

        if (!customerName) {
            alert('Please enter Customer Name');
            return;
        }

        const payload = {
            customerName: customerName,
            customerPhone: customerPhone,
            items: cart.map(item => ({
                productId: item.product.id,
                quantity: item.qty
            }))
        };

        fetch('/api/invoices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else {
                    return response.text().then(text => { throw new Error(text) });
                }
            })
            .then(invoice => {
                // Redirect to Print Page
                window.location.href = `print-invoice.html?id=${invoice.id}`;
            })
            .catch(error => {
                alert('Error creating invoice: ' + error.message);
            });
    });
});
