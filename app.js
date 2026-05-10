// ==========================================
// Family Memories App — Client-Side Storage
// ==========================================

const STORAGE_KEYS = {
    memories: 'family_memories',
    events: 'family_events',
    members: 'family_members',
};

// --------------- Data Layer ----------------

function getData(key) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function setData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function addItem(key, item) {
    const list = getData(key);
    item.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    item.createdAt = new Date().toISOString();
    list.unshift(item);
    setData(key, list);
    return item;
}

function removeItem(key, id) {
    const list = getData(key).filter(item => item.id !== id);
    setData(key, list);
}

// ------------- File Helpers ----------------

function fileToDataURL(file) {
    return new Promise((resolve) => {
        if (!file) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
    });
}

// -------------- Rendering ------------------

let currentFilter = 'all';

function renderAll() {
    renderMemories();
    renderTimeline();
    renderFamily();
    updateStats();
}

function updateStats() {
    document.getElementById('stat-memories').textContent = getData(STORAGE_KEYS.memories).length;
    document.getElementById('stat-events').textContent = getData(STORAGE_KEYS.events).length;
    document.getElementById('stat-members').textContent = getData(STORAGE_KEYS.members).length;
}

// --- Memories ---

function renderMemories() {
    const grid = document.getElementById('memories-grid');
    const empty = document.getElementById('no-memories');
    let memories = getData(STORAGE_KEYS.memories);

    if (currentFilter !== 'all') {
        memories = memories.filter(m => m.category === currentFilter);
    }

    if (memories.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = memories.map((m, i) => `
        <div class="memory-card bg-white rounded-2xl shadow-sm border border-warm-200 overflow-hidden cursor-pointer animate-fadeInUp relative group"
             style="animation-delay: ${i * 0.05}s"
             onclick="viewMemory('${m.id}')">
            <button onclick="event.stopPropagation(); deleteMemory('${m.id}')"
                    class="delete-btn absolute top-3 right-3 z-10 bg-white/90 backdrop-blur-sm text-gray-400 hover:text-red-500 rounded-full p-1.5 shadow-sm transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
            ${m.photo
                ? `<img src="${m.photo}" alt="${escapeHtml(m.title)}" class="memory-photo">`
                : `<div class="memory-placeholder h-48 flex items-center justify-center">
                       <span class="text-5xl opacity-60">${categoryEmoji(m.category)}</span>
                   </div>`}
            <div class="p-5">
                <div class="flex items-center gap-2 mb-2">
                    <span class="badge-${m.category} text-xs font-medium px-2.5 py-0.5 rounded-full">${capitalize(m.category)}</span>
                    <span class="text-xs text-gray-400">${formatDate(m.date)}</span>
                </div>
                <h3 class="font-semibold text-gray-900 mb-1 line-clamp-1">${escapeHtml(m.title)}</h3>
                <p class="text-sm text-gray-500 line-clamp-2">${escapeHtml(m.description)}</p>
                ${m.people ? `<div class="mt-3 flex items-center gap-1 text-xs text-gray-400">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    ${escapeHtml(m.people)}
                </div>` : ''}
            </div>
        </div>
    `).join('');
}

function viewMemory(id) {
    const memory = getData(STORAGE_KEYS.memories).find(m => m.id === id);
    if (!memory) return;

    const content = document.getElementById('view-memory-content');
    content.innerHTML = `
        ${memory.photo
            ? `<img src="${memory.photo}" alt="${escapeHtml(memory.title)}" class="view-memory-photo">`
            : `<div class="memory-placeholder h-64 flex items-center justify-center rounded-t-2xl">
                   <span class="text-7xl opacity-60">${categoryEmoji(memory.category)}</span>
               </div>`}
        <div class="p-6 sm:p-8">
            <div class="flex items-center gap-2 mb-3">
                <span class="badge-${memory.category} text-xs font-medium px-2.5 py-0.5 rounded-full">${capitalize(memory.category)}</span>
                <span class="text-sm text-gray-400">${formatDate(memory.date)}</span>
            </div>
            <h2 class="font-playfair text-2xl font-bold text-gray-900 mb-3">${escapeHtml(memory.title)}</h2>
            <p class="text-gray-600 leading-relaxed whitespace-pre-line">${escapeHtml(memory.description)}</p>
            ${memory.people ? `
                <div class="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2 text-sm text-gray-500">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                    People: ${escapeHtml(memory.people)}
                </div>` : ''}
        </div>
    `;
    openModal('view-memory-modal');
}

function deleteMemory(id) {
    if (!confirm('Remove this memory?')) return;
    removeItem(STORAGE_KEYS.memories, id);
    renderAll();
    showToast('Memory removed');
}

function filterMemories(category) {
    currentFilter = category;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === category);
    });
    renderMemories();
}

// --- Timeline ---

function renderTimeline() {
    const container = document.getElementById('timeline-container');
    const empty = document.getElementById('no-timeline');
    const events = getData(STORAGE_KEYS.events).sort((a, b) => b.year - a.year);

    if (events.length === 0) {
        container.innerHTML = '<div class="absolute left-4 sm:left-1/2 top-0 bottom-0 w-0.5 bg-forest-200 transform sm:-translate-x-1/2"></div>';
        empty.classList.remove('hidden');
        return;
    }

    empty.classList.add('hidden');
    container.innerHTML = `
        <div class="absolute left-4 sm:left-1/2 top-0 bottom-0 w-0.5 bg-forest-200 transform sm:-translate-x-1/2"></div>
        ${events.map((ev, i) => `
            <div class="timeline-item relative pl-12 sm:pl-0 mb-10 ${i % 2 === 0 ? 'sm:pr-[52%]' : 'sm:pl-[52%]'} group"
                 style="transition-delay: ${i * 0.1}s">
                <div class="absolute left-0 sm:left-1/2 top-1 w-8 h-8 bg-forest-100 border-2 border-forest-400 rounded-full flex items-center justify-center transform sm:-translate-x-1/2 text-sm z-10">
                    ${ev.icon || '⭐'}
                </div>
                <div class="bg-white rounded-xl p-5 shadow-sm border border-warm-200 relative">
                    <button onclick="deleteEvent('${ev.id}')"
                            class="delete-btn absolute top-3 right-3 text-gray-400 hover:text-red-500 transition">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                    <span class="text-sm font-mono text-forest-600 font-semibold">${ev.year}</span>
                    <h3 class="font-semibold text-gray-900 mt-1">${escapeHtml(ev.title)}</h3>
                    <p class="text-sm text-gray-500 mt-1">${escapeHtml(ev.description)}</p>
                </div>
            </div>
        `).join('')}
    `;

    requestAnimationFrame(() => {
        document.querySelectorAll('.timeline-item').forEach(el => el.classList.add('visible'));
    });
}

function deleteEvent(id) {
    if (!confirm('Remove this event?')) return;
    removeItem(STORAGE_KEYS.events, id);
    renderAll();
    showToast('Event removed');
}

// --- Family Members ---

function renderFamily() {
    const grid = document.getElementById('family-grid');
    const empty = document.getElementById('no-family');
    const members = getData(STORAGE_KEYS.members);

    if (members.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = members.map((m, i) => `
        <div class="member-card bg-white rounded-2xl shadow-sm border border-warm-200 overflow-hidden text-center animate-fadeInUp relative group"
             style="animation-delay: ${i * 0.05}s">
            <button onclick="deleteMember('${m.id}')"
                    class="delete-btn absolute top-3 right-3 z-10 bg-white/90 backdrop-blur-sm text-gray-400 hover:text-red-500 rounded-full p-1.5 shadow-sm transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
            ${m.photo
                ? `<div class="w-full aspect-square overflow-hidden"><img src="${m.photo}" alt="${escapeHtml(m.name)}" class="member-photo"></div>`
                : `<div class="w-full aspect-square avatar-placeholder flex items-center justify-center">
                       <span class="text-5xl">${getInitialsEmoji(m.name)}</span>
                   </div>`}
            <div class="p-4">
                <h3 class="font-semibold text-gray-900">${escapeHtml(m.name)}</h3>
                ${m.role ? `<p class="text-sm text-forest-600 mt-0.5">${escapeHtml(m.role)}</p>` : ''}
                ${m.quote ? `<p class="text-xs text-gray-400 mt-2 italic">"${escapeHtml(m.quote)}"</p>` : ''}
            </div>
        </div>
    `).join('');
}

function deleteMember(id) {
    if (!confirm('Remove this family member?')) return;
    removeItem(STORAGE_KEYS.members, id);
    renderAll();
    showToast('Member removed');
}

// ------------- Form Handlers ---------------

async function handleAddMemory(e) {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const photo = await fileToDataURL(fd.get('photo')?.size ? fd.get('photo') : null);

    addItem(STORAGE_KEYS.memories, {
        title: fd.get('title').trim(),
        date: fd.get('date'),
        category: fd.get('category'),
        description: fd.get('description').trim(),
        photo,
        people: fd.get('people').trim(),
    });

    form.reset();
    closeModal('add-memory-modal');
    renderAll();
    showToast('Memory saved!');
}

function handleAddEvent(e) {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);

    addItem(STORAGE_KEYS.events, {
        title: fd.get('title').trim(),
        year: parseInt(fd.get('year'), 10),
        description: fd.get('description').trim(),
        icon: fd.get('icon') || '⭐',
    });

    form.reset();
    closeModal('add-event-modal');
    renderAll();
    showToast('Event added!');
}

async function handleAddMember(e) {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const photo = await fileToDataURL(fd.get('photo')?.size ? fd.get('photo') : null);

    addItem(STORAGE_KEYS.members, {
        name: fd.get('name').trim(),
        role: fd.get('role').trim(),
        photo,
        quote: fd.get('quote').trim(),
    });

    form.reset();
    closeModal('add-member-modal');
    renderAll();
    showToast('Family member added!');
}

// ------------- Modal Helpers ---------------

function openModal(id) {
    document.getElementById(id).classList.add('modal-open');
    document.body.style.overflow = 'hidden';
}

function closeModal(id) {
    document.getElementById(id).classList.remove('modal-open');
    document.body.style.overflow = '';
}

function openAddMemoryModal() { openModal('add-memory-modal'); }
function openAddEventModal() { openModal('add-event-modal'); }
function openAddMemberModal() { openModal('add-member-modal'); }

// ------------- Icon Picker -----------------

function selectIcon(btn, icon) {
    btn.closest('form').querySelector('input[name="icon"]').value = icon;
    btn.closest('#icon-picker').querySelectorAll('.icon-option').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

// ------------- Toast -----------------------

function showToast(message) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-message').textContent = message;
    toast.classList.remove('translate-y-20', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
        toast.classList.remove('translate-y-0', 'opacity-100');
    }, 2500);
}

// ------------- Utilities -------------------

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function categoryEmoji(cat) {
    const map = { celebration: '🎉', vacation: '✈️', milestone: '🏆', everyday: '☀️' };
    return map[cat] || '📸';
}

function getInitialsEmoji(name) {
    const emojis = ['😊', '🌟', '💛', '🌻', '🦋', '🌈', '🍀', '🌸', '🐝', '🎨'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return emojis[Math.abs(hash) % emojis.length];
}

// ----------- Mobile Menu -------------------

document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('mobile-menu').classList.toggle('hidden');
});

document.querySelectorAll('#mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('mobile-menu').classList.add('hidden');
    });
});

// ----------- Scroll Spy --------------------

function onScroll() {
    const sections = ['home', 'memories', 'timeline', 'family'];
    const scrollY = window.scrollY + 100;

    for (const id of sections.reverse()) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.toggle('text-forest-700', link.getAttribute('href') === `#${id}`);
                link.classList.toggle('font-semibold', link.getAttribute('href') === `#${id}`);
            });
            break;
        }
    }
}
window.addEventListener('scroll', onScroll);

// Close modals on Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        ['add-memory-modal', 'add-event-modal', 'add-member-modal', 'view-memory-modal'].forEach(closeModal);
    }
});

// ----------- Seed Data ---------------------

function seedDataIfEmpty() {
    if (getData(STORAGE_KEYS.memories).length === 0 &&
        getData(STORAGE_KEYS.events).length === 0 &&
        getData(STORAGE_KEYS.members).length === 0) {

        const sampleMemories = [
            {
                title: 'Family Reunion BBQ',
                date: '2025-07-04',
                category: 'celebration',
                description: 'The whole family came together for the Fourth of July. Grandpa grilled his famous ribs and the kids put on a talent show in the backyard. A day full of laughter and love.',
                photo: null,
                people: 'Everyone!',
            },
            {
                title: 'Beach Vacation',
                date: '2025-08-15',
                category: 'vacation',
                description: 'We spent a week at the coast, building sandcastles, watching sunsets, and making memories that will last forever.',
                photo: null,
                people: 'Mom, Dad, Sarah, Ahmed',
            },
            {
                title: 'First Day of School',
                date: '2025-09-02',
                category: 'milestone',
                description: 'Little Emma started kindergarten today! She was so brave walking through those doors with her tiny backpack.',
                photo: null,
                people: 'Emma, Mom',
            },
            {
                title: 'Sunday Morning Pancakes',
                date: '2026-01-12',
                category: 'everyday',
                description: 'Nothing beats the simple joy of the whole family gathered around the table for pancakes on a lazy Sunday morning.',
                photo: null,
                people: 'The whole crew',
            },
            {
                title: 'Grandma\'s Birthday Surprise',
                date: '2026-03-20',
                category: 'celebration',
                description: 'We pulled off the perfect surprise party for Grandma\'s 70th birthday. The look on her face was priceless!',
                photo: null,
                people: 'Grandma, Grandpa, Mom, Dad, Uncle Tom, Aunt May',
            },
        ];

        const sampleEvents = [
            { title: 'Grandma & Grandpa\'s Wedding', year: 1980, description: 'Where our family story began. A beautiful spring ceremony that started it all.', icon: '💒' },
            { title: 'Mom Was Born', year: 1985, description: 'The first of three children, bringing endless joy to the family.', icon: '👶' },
            { title: 'Family Moved to Our Town', year: 1998, description: 'A fresh start in a new city that became our forever home.', icon: '🏠' },
            { title: 'Dad Graduated College', year: 2000, description: 'First in the family to earn a degree — a proud moment for everyone.', icon: '🎓' },
            { title: 'Mom & Dad\'s Wedding', year: 2005, description: 'Two families became one on a gorgeous summer day.', icon: '💒' },
            { title: 'Sarah Was Born', year: 2008, description: 'Our family grew with the arrival of our first little star.', icon: '👶' },
            { title: 'First Family Vacation', year: 2012, description: 'A road trip across the coast that started our tradition of annual adventures.', icon: '✈️' },
            { title: 'Ahmed Joined the Family', year: 2015, description: 'Another blessing — our youngest arrived and completed the picture.', icon: '👶' },
        ];

        const sampleMembers = [
            { name: 'Grandma', role: 'The Heart of the Family', photo: null, quote: 'Love is the secret ingredient' },
            { name: 'Grandpa', role: 'The Storyteller', photo: null, quote: 'Every ending is a new beginning' },
            { name: 'Mom', role: 'The Organizer', photo: null, quote: 'Family first, always' },
            { name: 'Dad', role: 'The Cook', photo: null, quote: 'Life is better with good food' },
            { name: 'Sarah', role: 'Daughter', photo: null, quote: 'Dream big, laugh bigger' },
            { name: 'Ahmed', role: 'Son', photo: null, quote: 'Adventure is out there!' },
            { name: 'Uncle Tom', role: 'The Jokester', photo: null, quote: 'Why so serious?' },
            { name: 'Aunt May', role: 'The Artist', photo: null, quote: 'Create something beautiful every day' },
        ];

        sampleMemories.forEach(m => addItem(STORAGE_KEYS.memories, m));
        sampleEvents.forEach(e => addItem(STORAGE_KEYS.events, e));
        sampleMembers.forEach(m => addItem(STORAGE_KEYS.members, m));
    }
}

// ----------- Init --------------------------

seedDataIfEmpty();
renderAll();
