document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById("productModal");
    const btn = document.getElementById("addProductBtn");
    const span = document.getElementsByClassName("close")[0];
    const form = document.getElementById("productForm");
    const tableBody = document.getElementById("productTableBody");

    const searchInput = document.getElementById("searchInput");
    let allProducts = [];

    // Load products on page load
    fetchProducts();

    // Search Logic
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = allProducts.filter(p =>
            p.name.toLowerCase().includes(term) ||
            (p.code && p.code.toLowerCase().includes(term)) ||
            (p.category && p.category.toLowerCase().includes(term))
        );
        renderTable(filtered);
    });

    // Modal Logic
    btn.onclick = function () {
        modal.style.display = "block";
    }

    span.onclick = function () {
        modal.style.display = "none";
    }

    window.onclick = function (event) {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    }

    // Handle Form Submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = {
            name: document.getElementById('name').value,
            code: document.getElementById('code').value,
            category: document.getElementById('category').value,
            sellingPrice: parseFloat(document.getElementById('sellingPrice').value),
            costPrice: parseFloat(document.getElementById('costPrice').value) || 0,
            stockQuantity: parseInt(document.getElementById('stockQuantity').value),
            taxRate: parseFloat(document.getElementById('taxRate').value) || 0
        };

        saveProduct(formData);
    });

    function saveProduct(productData) {
        fetch('/api/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData),
        })
            .then(response => response.json())
            .then(data => {
                console.log('Success:', data);
                modal.style.display = "none";
                form.reset();
                fetchProducts(); // Refresh list
            })
            .catch((error) => {
                console.error('Error:', error);
                alert('Failed to save product');
            });
    }

    function fetchProducts() {
        fetch('/api/products')
            .then(response => response.json())
            .then(products => {
                allProducts = products;
                renderTable(allProducts);
            })
            .catch(error => console.error('Error fetching products:', error));
    }

    function renderTable(products) {
        tableBody.innerHTML = '';
        products.forEach(product => {
            const row = `
                <tr>
                    <td>
                        <div style="font-weight: 600;">${product.name}</div>
                    </td>
                    <td>${product.code || '-'}</td>
                    <td>${product.category || '-'}</td>
                    <td>
                        <span class="badge ${product.stockQuantity < 10 ? 'pending' : 'paid'}">
                            ${product.stockQuantity}
                        </span>
                    </td>
                    <td>₹ ${product.sellingPrice.toFixed(2)}</td>
                    <td>
                        <button class="icon-btn" onclick="deleteProduct(${product.id})">
                            <i class="fa-solid fa-trash" style="color: #ef4444;"></i>
                        </button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    }

    // Expose delete function to window so onclick works
    window.deleteProduct = function (id) {
        if (confirm('Are you sure you want to delete this product?')) {
            fetch(`/api/products/${id}`, {
                method: 'DELETE'
            })
                .then(() => fetchProducts())
                .catch(error => console.error('Error deleting product:', error));
        }
    }
});
