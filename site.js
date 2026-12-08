document.addEventListener('DOMContentLoaded', function () {
    'use strict';

    const toastEl = document.getElementById('toast');
    let toastTimer = null;

    function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.style.opacity = '1';
        toastEl.style.transform = 'translateX(-50%) translateY(0)';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toastEl.style.opacity = '0';
            toastEl.style.transform = 'translateX(-50%) translateY(120px)';
        }, 2200);
    }

    const cards = Array.prototype.slice.call(document.querySelectorAll('#cardsContainer .forum-card'));
    const cardsContainer = document.getElementById('cardsContainer');
    const emptyFilter = document.getElementById('emptyFilter');
    const sectionTitle = document.getElementById('sectionTitle');
    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');
    const searchHint = document.getElementById('searchHint');
    const resultsInfo = document.getElementById('resultsInfo');
    const sortSelect = document.getElementById('sortSelect');
    const filterBtns = document.querySelectorAll('.filter-btn');

    const filterTitles = { all: 'Свежие обсуждения', news: 'Новости', questions: 'Вопросы', events: 'События', announcements: 'Объявления' };
    let currentFilter = 'all';
    let currentQuery = '';

    cards.forEach(function (card) {
        card.setAttribute('data-search', card.textContent.toLowerCase().replace(/\s+/g, ' ').trim());
    });

    function matchesQuery(card, q) {
        if (!q) return true;
        const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
        const text = card.getAttribute('data-search');
        return terms.every(function (t) { return text.indexOf(t) !== -1; });
    }

    function applySort() {
        const mode = sortSelect.value;
        const sorted = cards.slice();
        if (mode === 'replies') {
            sorted.sort(function (a, b) { return (+b.dataset.replies || 0) - (+a.dataset.replies || 0); });
        } else if (mode === 'alpha') {
            sorted.sort(function (a, b) {
                const ta = a.querySelector('.card-title').textContent.trim().toLowerCase();
                const tb = b.querySelector('.card-title').textContent.trim().toLowerCase();
                return ta.localeCompare(tb, 'ru');
            });
        } else {
            sorted.sort(function (a, b) { return (+a.dataset.time || 0) - (+b.dataset.time || 0); });
        }
        sorted.forEach(function (card) { cardsContainer.appendChild(card); });
    }

    function applyFilterAndSearch() {
        let visibleCount = 0;
        cards.forEach(function (card) {
            const matchCategory = (currentFilter === 'all') || (card.getAttribute('data-category') === currentFilter);
            const matchSearch = matchesQuery(card, currentQuery);
            const show = matchCategory && matchSearch;
            card.style.display = show ? '' : 'none';
            if (show) visibleCount++;
        });
        emptyFilter.style.display = visibleCount === 0 ? 'block' : 'none';
        sectionTitle.textContent = currentQuery ? 'Результаты поиска' : (filterTitles[currentFilter] || 'Обсуждения');
        searchHint.textContent = currentQuery
            ? 'Найдено: ' + visibleCount + ' из ' + cards.length + ' по запросу «' + currentQuery + '»'
            : '';
        resultsInfo.textContent = visibleCount + ' тем показано';
        searchClear.style.display = currentQuery ? 'inline-block' : 'none';
    }

    function setActiveFilterBtn(filter) {
        filterBtns.forEach(function (b) {
            b.classList.remove('active-filter');
            b.classList.add('btn-outline-secondary');
            if (b.getAttribute('data-filter') === filter) {
                b.classList.add('active-filter');
                b.classList.remove('btn-outline-secondary');
            }
        });
    }

    filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            currentFilter = this.getAttribute('data-filter');
            setActiveFilterBtn(currentFilter);
            applyFilterAndSearch();
        });
    });

    searchInput.addEventListener('input', function () {
        currentQuery = this.value.trim();
        applyFilterAndSearch();
    });

    searchClear.addEventListener('click', function () {
        searchInput.value = '';
        currentQuery = '';
        applyFilterAndSearch();
        searchInput.focus();
    });

    sortSelect.addEventListener('change', function () {
        applySort();
        applyFilterAndSearch();
    });

    document.getElementById('resetFilter').addEventListener('click', function () {
        searchInput.value = '';
        currentQuery = '';
        currentFilter = 'all';
        setActiveFilterBtn('all');
        applyFilterAndSearch();
    });

    cards.forEach(function (card) {
        card.style.cursor = 'pointer';
        card.addEventListener('click', function () {
            const title = this.querySelector('.card-title');
            showToast('📖 Открыта тема: «' + (title ? title.textContent.trim() : 'обсуждение') + '»');
        });
    });

    const sideItems = document.querySelectorAll('.side-item');
    const sideMap = {
        home: { title: 'Свежие обсуждения', filter: 'all' },
        discussions: { title: 'Все обсуждения', filter: 'all' },
        events: { title: 'События', filter: 'events' },
        tags: { title: 'Обсуждения по тегам', filter: 'all' },
        members: { title: 'Участники', filter: 'all' }
    };

    sideItems.forEach(function (item) {
        item.addEventListener('click', function (e) {
            e.preventDefault();
            sideItems.forEach(function (i) { i.classList.remove('active'); });
            this.classList.add('active');
            const section = this.getAttribute('data-section');
            const cfg = sideMap[section] || sideMap.home;

            if (section === 'tags') {
                const tagsBlock = document.getElementById('tagsBlock');
                tagsBlock.classList.add('highlight-pulse');
                tagsBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(function () { tagsBlock.classList.remove('highlight-pulse'); }, 1600);
                showToast('🏷️ Популярные теги — справа');
                return;
            }
            if (section === 'members') {
                showToast('👥 Участники: 18 420 человек');
                return;
            }
            currentFilter = cfg.filter;
            setActiveFilterBtn(currentFilter);
            applyFilterAndSearch();
            sectionTitle.textContent = cfg.title;
            showToast('📍 ' + cfg.title);
        });
    });

    document.getElementById('brandLink').addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('🏙️ Добро пожаловать на форум!');
    });

    document.getElementById('navForum').addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelectorAll('.navbar-nav .nav-item').forEach(function (n) { n.classList.remove('active'); });
        this.classList.add('active');
        showToast('Вы уже на форуме');
    });

    document.getElementById('navMembers').addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelectorAll('.navbar-nav .nav-item').forEach(function (n) { n.classList.remove('active'); });
        this.classList.add('active');
        showToast('👥 Участники: 18 420 человек');
    });

    document.getElementById('navRules').addEventListener('click', function (e) {
        e.preventDefault();
        $('#rulesModal').modal('show');
    });

    document.getElementById('rulesBtn').addEventListener('click', function (e) {
        e.preventDefault();
        $('#rulesModal').modal('show');
    });

    document.querySelectorAll('.tag-clickable').forEach(function (tag) {
        tag.addEventListener('click', function (e) {
            e.preventDefault();
            const t = this.getAttribute('data-tag');
            searchInput.value = '#' + t;
            currentQuery = '#' + t;
            applyFilterAndSearch();
            showToast('🏷️ Поиск по тегу: #' + t);
            searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    });

    document.querySelectorAll('.online-user').forEach(function (user) {
        user.style.cursor = 'pointer';
        user.addEventListener('click', function () {
            showToast('👤 ' + this.getAttribute('data-user') + ' — профиль');
        });
    });

    const onlineNowEl = document.getElementById('onlineNow');
    const onlineSidebar = document.getElementById('onlineBadgeSidebar');
    let currentOnline = 386;
    setInterval(function () {
        const delta = Math.floor(Math.random() * 5) - 2;
        currentOnline = Math.max(300, currentOnline + delta);
        if (onlineNowEl) onlineNowEl.textContent = currentOnline + ' участников онлайн';
        if (onlineSidebar) onlineSidebar.textContent = currentOnline;
    }, 5000);

    applySort();
    applyFilterAndSearch();
    setTimeout(function () { showToast('💡 Иконки слева подписаны, теги справа кликабельны'); }, 800);
});