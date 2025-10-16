document.addEventListener('DOMContentLoaded', () => {
    const mockData = [
        { game: 'Gali', date: '2025-10-16', result: '54', status: 'Pass' },
        { game: 'Disawar', date: '2025-10-16', result: '82', status: 'Pass' },
        { game: 'Faridabad', date: '2025-10-16', result: '31', status: 'Pass' },
        { game: 'Ghaziabad', date: '2025-10-16', result: '78', status: 'Pass' },
        { game: 'Gali', date: '2025-10-15', result: '99', status: 'Pass' },
        { game: 'Disawar', date: '2025-10-15', result: '12', status: 'Pass' },
        { game: 'Faridabad', date: '2025-10-15', result: '45', status: 'Pass' },
        { game: 'Ghaziabad', date: '2025-10-15', result: '63', status: 'Pass' },
    ];

    const cardsGrid = document.querySelector('.cards-grid');
    const tableBody = document.querySelector('.results-table tbody');
    const sidebarList = document.querySelector('.sidebar ul');
    const tabs = document.querySelectorAll('.tab-btn');
    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('.nav');

    function renderData(filter = 'all') {
        cardsGrid.innerHTML = '';
        tableBody.innerHTML = '';
        sidebarList.innerHTML = '';

        const filteredData = filter === 'all' ? mockData : mockData.filter(item => item.game.toLowerCase() === filter);

        filteredData.forEach(item => {
            // Render cards
            const card = document.createElement('div');
            card.classList.add('card');
            card.innerHTML = `
                <h3>${item.result}</h3>
                <p>${item.game}</p>
                <p>${item.date}</p>
            `;
            cardsGrid.appendChild(card);

            // Render table
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.game}</td>
                <td>${item.date}</td>
                <td>${item.result}</td>
                <td>${item.status}</td>
            `;
            tableBody.appendChild(row);
        });

        // Render sidebar
        mockData.slice(0, 5).forEach(item => {
            const li = document.createElement('li');
            li.textContent = `${item.game}: ${item.result}`;
            sidebarList.appendChild(li);
        });
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderData(tab.dataset.filter);
        });
    });

    hamburger.addEventListener('click', () => {
        nav.classList.toggle('active');
    });

    renderData();
});