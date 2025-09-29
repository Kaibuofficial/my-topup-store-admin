document.addEventListener('DOMContentLoaded', () => {
    const apiKeyInput = document.getElementById('apiKey'), saveApiBtn = document.getElementById('saveApiBtn'), apiStatus = document.getElementById('api-status');
    const checkBalanceBtn = document.getElementById('checkBalanceBtn'), balanceStatus = document.getElementById('balance-status');
    const topUpForm = document.getElementById('topUpForm'), topupStatus = document.getElementById('topup-status');
    const productForm = document.getElementById('productForm'), productTableBody = document.querySelector('#productTable tbody'), productIdToEdit = document.getElementById('productIdToEdit'), cancelEditBtn = document.getElementById('cancelEditBtn');
    const userTableBody = document.querySelector('#userTable tbody');

    function saveApiKey() { localStorage.setItem('busanApiKey', apiKeyInput.value); apiStatus.textContent = "API Key Saved!"; apiStatus.style.color = 'green'; setTimeout(() => apiStatus.textContent = '', 2000); }
    function loadApiKey() { const savedKey = localStorage.getItem('busanApiKey'); if (savedKey) { apiKeyInput.value = savedKey; apiStatus.textContent = "API Key Loaded."; apiStatus.style.color = 'blue'; } }
    async function checkApiBalance() { const apiKey = apiKeyInput.value; if (!apiKey) { alert('Please save an API key first.'); return; } balanceStatus.textContent = 'Checking...'; balanceStatus.style.color = '#333'; try { const response = await fetch('https://1gamestopup.com/api/v1/api-service/balance?currency=INR', { headers: { 'x-api-key': apiKey } }); const data = await response.json(); if (data.success) { balanceStatus.textContent = `Success! Current Balance: ${data.data.balance}`; balanceStatus.style.color = 'green'; } else { throw new Error(data.error || 'API error.'); } } catch (error) { balanceStatus.textContent = `Error: ${error.message}.`; balanceStatus.style.color = 'red'; } }

    function renderUsers() {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        userTableBody.innerHTML = '';
        users.forEach(user => {
            const row = document.createElement('tr');
            if (user.isBanned) row.classList.add('banned-row');
            const banButtonText = user.isBanned ? 'Unban' : 'Ban';
            const banButtonClass = user.isBanned ? 'unban-btn' : 'ban-btn';
            row.innerHTML = `<td>${user.email}</td><td>${user.username}</td><td>₹${user.wallet || 0}</td><td>${user.isBanned ? 'Banned' : 'Active'}</td><td><button class="action-btn ${banButtonClass}" data-email="${user.email}">${banButtonText}</button></td>`;
            userTableBody.appendChild(row);
        });
    }

    function handleUserTableClick(event) {
        const target = event.target;
        if (target.classList.contains('action-btn')) {
            const userEmail = target.dataset.email;
            let users = JSON.parse(localStorage.getItem('users')) || [];
            const userIndex = users.findIndex(u => u.email === userEmail);
            if (userIndex > -1) { users[userIndex].isBanned = !users[userIndex].isBanned; localStorage.setItem('users', JSON.stringify(users)); renderUsers(); }
        }
    }

    function handleTopUp(event) {
        event.preventDefault();
        const email = document.getElementById('topUpEmail').value;
        const amount = parseInt(document.getElementById('topUpAmount').value);
        if (isNaN(amount) || amount <= 0) { topupStatus.textContent = 'Invalid amount.'; topupStatus.style.color = 'red'; return; }
        let users = JSON.parse(localStorage.getItem('users')) || [];
        const userIndex = users.findIndex(user => user.email === email);
        if (userIndex === -1) { topupStatus.textContent = 'User not found.'; topupStatus.style.color = 'red'; return; }
        users[userIndex].wallet = (users[userIndex].wallet || 0) + amount;
        localStorage.setItem('users', JSON.stringify(users));
        topupStatus.textContent = `Added ₹${amount} to ${email}'s wallet.`;
        topupStatus.style.color = 'green';
        topUpForm.reset();
        renderUsers();
        setTimeout(() => topupStatus.textContent = '', 3000);
    }
    
    let products = JSON.parse(localStorage.getItem('products')) || [];
    function renderProducts() { productTableBody.innerHTML = ''; products.forEach((p, index) => { const row = document.createElement('tr'); row.innerHTML = `<td>${p.title}</td><td>${p.price}</td><td>${p.id}</td><td><button class="action-btn edit-btn" data-index="${index}">Edit</button><button class="action-btn delete-btn" data-index="${index}">Delete</button></td>`; productTableBody.appendChild(row); }); }
    function saveProducts() { localStorage.setItem('products', JSON.stringify(products)); renderProducts(); }
    function handleFormSubmit(event) { event.preventDefault(); const diamond = document.getElementById('productDiamondAmount').value, price = document.getElementById('productPriceAmount').value, id = document.getElementById('productId').value, editIndex = productIdToEdit.value; const title = `${diamond} 💎`, priceText = `₹${price}`; if (editIndex !== '') { products[editIndex] = { title, price: priceText, id }; } else { products.push({ title, price: priceText, id }); } saveProducts(); productForm.reset(); productIdToEdit.value = ''; cancelEditBtn.style.display = 'none'; }
    function handleTableClick(event) {
        const target = event.target, index = target.dataset.index;
        if (target.classList.contains('delete-btn')) { if (confirm('Are you sure?')) { products.splice(index, 1); saveProducts(); } }
        if (target.classList.contains('edit-btn')) { const p = products[index]; document.getElementById('productDiamondAmount').value = p.title.replace(' 💎', '').trim(); document.getElementById('productPriceAmount').value = p.price.replace('₹', '').trim(); document.getElementById('productId').value = p.id; productIdToEdit.value = index; cancelEditBtn.style.display = 'inline-block'; }
    }
    function cancelEdit() { productForm.reset(); productIdToEdit.value = ''; cancelEditBtn.style.display = 'none'; }

    saveApiBtn.addEventListener('click', saveApiKey);
    checkBalanceBtn.addEventListener('click', checkApiBalance);
    topUpForm.addEventListener('submit', handleTopUp);
    userTableBody.addEventListener('click', handleUserTableClick);
    productForm.addEventListener('submit', handleFormSubmit);
    productTableBody.addEventListener('click', handleTableClick);
    cancelEditBtn.addEventListener('click', cancelEdit);
    
    loadApiKey();
    renderProducts();
    renderUsers();
});