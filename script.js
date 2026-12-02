// === НАСТРОЙКИ SUPABASE ===
const SUPABASE_URL = 'https://xqzkpqjihzvcmngkrpzc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhxemtwcWppaHp2Y21uZ2tycHpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2MjMzMjEsImV4cCI6MjExMTE5OTMyMX0.uH7wyh-yElvHgH5uNiMziTHPaYCC8SmxzXuU1mHSpU8';

// Создаём клиент с явным сохранением сессии
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        persistSession: true,        // Сохранять сессию в localStorage
        autoRefreshToken: true,      // Автообновление токена
        detectSessionInUrl: true,    // Проверять сессию в URL
        storageKey: 'digle-auth'     // Ключ в localStorage
    }
});
// === LANDING PAGE ===
const landingPage = document.getElementById('landingPage');
const showLoginBtn = document.getElementById('showLoginBtn');
const showRegisterBtn = document.getElementById('showRegisterBtn');
const backToLanding = document.getElementById('backToLanding');

// Показать форму входа
showLoginBtn.addEventListener('click', () => {
    landingPage.style.display = 'none';
    authScreen.style.display = 'flex';
    authTitle.textContent = 'Вход в Digle';
    nameField.style.display = 'none';
    authBtn.textContent = 'Войти';
    switchText.textContent = 'Нет аккаунта?';
    switchLink.textContent = 'Зарегистрироваться';
});

// Показать форму регистрации
showRegisterBtn.addEventListener('click', () => {
    landingPage.style.display = 'none';
    authScreen.style.display = 'flex';
    authTitle.textContent = 'Создать аккаунт';
    nameField.style.display = 'block';
    authBtn.textContent = 'Зарегистрироваться';
    switchText.textContent = 'Уже есть аккаунт?';
    switchLink.textContent = 'Войти';
});

// Вернуться на landing
backToLanding.addEventListener('click', () => {
    authScreen.style.display = 'none';
    landingPage.style.display = 'flex';
});

// Проверка сессии при загрузке
db.auth.getSession().then(({ data: { session } }) => {
    if (session) {
        // Пользователь уже авторизован — сразу показываем приложение
        landingPage.style.display = 'none';
        authScreen.style.display = 'none';
        app.style.display = 'flex';
        currentUser = session.user;
        isAppInitialized = true;
        
        loadProfile().then(() => {
            loadSettings();
            loadAllUsers();
            setupPresence();
        });
    }
});

// === ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ===
let currentUser = null;
let currentProfile = null;
let currentChat = null;
let currentSettings = null;
let messagesSubscription = null;
let presenceChannel = null;
let isAppInitialized = false;

// === ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ DOM ===
const authScreen = document.getElementById('authScreen');
const app = document.getElementById('app');
const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('authTitle');
const nameField = document.getElementById('nameField');
const authBtn = document.getElementById('authBtn');
const switchText = document.getElementById('switchText');
const switchLink = document.getElementById('switchLink');

const burgerBtn = document.getElementById('burgerBtn');
const leftPanel = document.getElementById('leftPanel');
const userIconBtn = document.getElementById('userIconBtn');
const rightPanel = document.getElementById('rightPanel');
const backdrop = document.getElementById('backdrop');

// === УПРАВЛЕНИЕ ПАНЕЛЯМИ ===
function openPanel(panel) {
    leftPanel.classList.remove('open');
    rightPanel.classList.remove('open');
    panel.classList.add('open');
    backdrop.classList.add('show');
}

function closePanels() {
    leftPanel.classList.remove('open');
    rightPanel.classList.remove('open');
    backdrop.classList.remove('show');
}

burgerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (leftPanel.classList.contains('open')) {
        closePanels();
    } else {
        openPanel(leftPanel);
    }
});

// Клик по аватарке в шапке → открыть кабинет
userIconBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openCabinetModal();
});

backdrop.addEventListener('click', closePanels);

// === КНОПКА НАСТРОЙКИ ===
document.getElementById('settingsMenuItem').addEventListener('click', () => {
    window.location.href = 'settings.html';
});

document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function() {
        if (this.id !== 'settingsMenuItem') {
            document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        }
    });
});

// === ЭМОДЗИ ПИКЕР ===
const emojis = ['😀', '😂', '🥰', '😎', '🤔', '👍', '❤️', '🔥', '🎉', '😭', '🙏', '💪', '👀', '🎮', '💯', '✨', '😅', '🤣', '😍', '🥺', '😤', '🤡', '💀', '👻', '🎃', '🌟', '⭐', '🌈', '☀️', '🌙', '⚡', '❄️'];
const emojiPicker = document.getElementById('emojiPicker');

emojis.forEach(emoji => {
    const span = document.createElement('span');
    span.textContent = emoji;
    span.addEventListener('click', () => {
        const input = document.getElementById('messageInput');
        input.value += emoji;
        input.focus();
        emojiPicker.style.display = 'none';
    });
    emojiPicker.appendChild(span);
});

document.getElementById('emojiBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    emojiPicker.style.display = emojiPicker.style.display === 'grid' ? 'none' : 'grid';
});

document.addEventListener('click', () => {
    emojiPicker.style.display = 'none';
});

// === ПЕРЕКЛЮЧЕНИЕ ВХОД/РЕГИСТРАЦИЯ ===
switchLink.addEventListener('click', (e) => {
    e.preventDefault();
    const isLogin = authTitle.textContent === 'Вход в Digle';
    if (isLogin) {
        authTitle.textContent = 'Создать аккаунт';
        nameField.style.display = 'block';
        authBtn.textContent = 'Зарегистрироваться';
        switchText.textContent = 'Уже есть аккаунт?';
        switchLink.textContent = 'Войти';
    } else {
        authTitle.textContent = 'Вход в Digle';
        nameField.style.display = 'none';
        authBtn.textContent = 'Войти';
        switchText.textContent = 'Нет аккаунта?';
        switchLink.textContent = 'Зарегистрироваться';
    }
});

// === АВТОРИЗАЦИЯ ===
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const username = document.getElementById('regUsername').value.trim();
    const isLogin = authTitle.textContent === 'Вход в Digle';

    authBtn.disabled = true;
    const oldText = authBtn.textContent;
    authBtn.textContent = 'Загрузка...';

    try {
        if (isLogin) {
            const { data, error } = await db.auth.signInWithPassword({ email, password });
            if (error) throw error;
            currentUser = data.user;
        } else {
            if (!username) {
                alert('Введите имя пользователя');
                authBtn.disabled = false;
                authBtn.textContent = oldText;
                return;
            }
            const { data, error } = await db.auth.signUp({
                email, password,
                options: { data: { username } }
            });
            if (error) throw error;
            currentUser = data.user;

            const { data: profile, error: profileError } = await db
                .from('profiles')
                .insert({ id: currentUser.id, username, role: 'user' })
                .select()
                .single();

            if (profileError) throw profileError;
        }

        isAppInitialized = true;
        authScreen.style.display = 'none';
        app.style.display = 'flex';

        await loadProfile();
        await loadSettings();
        await loadAllUsers();
        setupPresence();
    } catch (err) {
        console.error('ОШИБКА АВТОРИЗАЦИИ:', err);
        alert('Ошибка: ' + err.message);
        authBtn.disabled = false;
        authBtn.textContent = oldText;
    }
});

// === ЗАГРУЗКА ПРОФИЛЯ ===
async function loadProfile() {
    let { data: profile } = await db
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .single();

    if (!profile) {
        const username = currentUser.user_metadata?.username || 'User' + Math.floor(Math.random() * 1000);
        const { data: newProfile } = await db
            .from('profiles')
            .insert({ id: currentUser.id, username, role: 'user' })
            .select()
            .single();
        profile = newProfile;
    }

    currentProfile = profile;

    const displayName = profile?.username || 'Без имени';
    const displayId = profile?.display_id || '???';
    const bio = profile?.bio || '';

    const profileNameEl = document.getElementById('profileName');
    const editUsernameEl = document.getElementById('editUsername');
    const avatarLetterEl = document.getElementById('avatarLetter');
    const profileIdEl = document.getElementById('profileId');
    const bioEl = document.getElementById('profileBio');

    if (profileNameEl) profileNameEl.textContent = displayName;
    if (editUsernameEl) editUsernameEl.value = displayName;
    if (profileIdEl) profileIdEl.textContent = displayId;
    if (bioEl) bioEl.value = bio;

    if (avatarLetterEl) {
        avatarLetterEl.textContent = displayName[0].toUpperCase();
    }

    userIconBtn.textContent = displayName[0].toUpperCase();

    if (profile?.avatar_url) {
        const avatarHtml = `<img src="${profile.avatar_url}" alt="">`;
        const profileAvatarEl = document.getElementById('profileAvatar');
        if (profileAvatarEl) profileAvatarEl.innerHTML = avatarHtml;
        userIconBtn.innerHTML = avatarHtml;
    }
}

// === ЗАГРУЗКА НАСТРОЕК ===
async function loadSettings() {
    let { data: settings } = await db
        .from('user_settings')
        .select('*')
        .eq('user_id', currentUser.id)
        .single();

    if (!settings) {
        const { data: newSettings } = await db
            .from('user_settings')
            .insert({ user_id: currentUser.id })
            .select()
            .single();
        settings = newSettings;
    }

    currentSettings = settings;

    if (settings?.theme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }

    if (settings?.chat_background) {
        const chatArea = document.querySelector('.chat-area');
        chatArea.style.backgroundImage = `url(${settings.chat_background})`;
        chatArea.style.backgroundSize = 'cover';
        chatArea.style.backgroundPosition = 'center';
        chatArea.style.backgroundRepeat = 'no-repeat';
    }
}

// === СОХРАНЕНИЕ НАСТРОЕК ===
document.getElementById('saveSettingsBtn')?.addEventListener('click', async () => {
    const theme = document.getElementById('settingsTheme').value;
    const sounds = document.getElementById('settingsSounds').checked;
    const notifications = document.getElementById('settingsNotifications').checked;
    const fontSize = parseInt(document.getElementById('settingsFontSize').value);

    const { error } = await db
        .from('user_settings')
        .upsert({
            user_id: currentUser.id,
            theme,
            sounds,
            notifications,
            font_size: fontSize
        });

    if (error) {
        alert('Ошибка: ' + error.message);
        return;
    }

    currentSettings = { theme, sounds, notifications, font_size: fontSize };

    if (theme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }

    document.documentElement.style.fontSize = fontSize + 'px';
    showToast('Настройки сохранены!');
});

// === СМЕНА ПАРОЛЯ ===
document.getElementById('changePasswordBtn')?.addEventListener('click', async () => {
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (!newPassword || newPassword.length < 6) {
        alert('Пароль должен быть не менее 6 символов');
        return;
    }

    if (newPassword !== confirmPassword) {
        alert('Пароли не совпадают');
        return;
    }

    const { error } = await db.auth.updateUser({ password: newPassword });

    if (error) {
        alert('Ошибка: ' + error.message);
    } else {
        showToast('Пароль изменён!');
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmPassword').value = '';
    }
});

// === УДАЛЕНИЕ АККАУНТА ===
document.getElementById('deleteAccountBtn')?.addEventListener('click', async () => {
    if (!confirm('Ты уверен? Все данные будут удалены безвозвратно!')) return;

    const password = prompt('Введи пароль для подтверждения:');
    if (!password) return;

    const { error: signInError } = await db.auth.signInWithPassword({
        email: currentUser.email,
        password
    });

    if (signInError) {
        alert('Неверный пароль');
        return;
    }

    await db.from('profiles').delete().eq('id', currentUser.id);
    await db.auth.signOut();
    location.reload();
});

// === СОХРАНЕНИЕ BIO ===
document.getElementById('saveBioBtn')?.addEventListener('click', async () => {
    const bio = document.getElementById('profileBio').value.trim();

    const { error } = await db
        .from('profiles')
        .update({ bio })
        .eq('id', currentUser.id);

    if (error) {
        alert('Ошибка: ' + error.message);
    } else {
        showToast('Bio сохранено!');
    }
});

// === ЗАГРУЗКА ВСЕХ ПОЛЬЗОВАТЕЛЕЙ (с диагностикой) ===
async function loadAllUsers() {
    const contactsList = document.getElementById('contactsList');
    if (!contactsList) return;

    const { data: users, error } = await db
        .from('profiles')
        .select('id, username, avatar_url, display_id, is_online, last_seen, verified')
        .neq('id', currentUser.id)
        .order('username', { ascending: true });

    if (error) {
        console.error('Ошибка загрузки пользователей:', error);
        contactsList.innerHTML = `<div class="list-error">⚠️ Ошибка: ${error.message}</div>`;
        return;
    }

    const { data: aliases } = await db
        .from('contact_aliases')
        .select('contact_id, alias')
        .eq('user_id', currentUser.id);

    const aliasMap = {};
    if (aliases) {
        aliases.forEach(a => { aliasMap[a.contact_id] = a.alias; });
    }

    contactsList.innerHTML = '';

    if (!users || users.length === 0) {
        contactsList.innerHTML = '<div class="list-empty">Никого нет. Пригласи друга!</div>';
        return;
    }

    // Сортировка: верифицированные сверху
    const sortedUsers = [...users].sort((a, b) => {
        if (a.verified && !b.verified) return -1;
        if (!a.verified && b.verified) return 1;
        return 0;
    });

    const verifiedUsers = sortedUsers.filter(u => u.verified);
    const regularUsers = sortedUsers.filter(u => !u.verified);

    if (verifiedUsers.length > 0) {
        const title = document.createElement('div');
        title.className = 'contacts-section-title';
        title.textContent = '⭐ Верифицированные';
        contactsList.appendChild(title);

        verifiedUsers.forEach(u => {
            contactsList.appendChild(createContactItem(u, aliasMap[u.id] || u.username));
        });
    }

    if (regularUsers.length > 0) {
        const title = document.createElement('div');
        title.className = 'contacts-section-title';
        title.textContent = '👥 Все пользователи';
        contactsList.appendChild(title);

        regularUsers.forEach(u => {
            contactsList.appendChild(createContactItem(u, aliasMap[u.id] || u.username));
        });
    }
}

function createContactItem(user, displayName) {
    const item = document.createElement('div');
    item.className = 'contact-item';
    item.dataset.userId = user.id;

    const verifiedBadge = user.verified ? '<div class="contact-verified-badge"></div>' : '';
    const onlineDot = user.is_online ? '<div class="contact-online"></div>' : '';

    item.innerHTML = `
        <div class="contact-avatar-wrapper">
            <div class="contact-avatar">
                ${user.avatar_url ? `<img src="${user.avatar_url}" alt="">` : (displayName || '?')[0].toUpperCase()}
            </div>
            ${verifiedBadge}
        </div>
        <div class="contact-info">
            <div class="contact-name">${displayName}</div>
            <div class="contact-id">${user.display_id || '???'} ${user.is_online ? '· онлайн' : ''}</div>
        </div>
        ${onlineDot}
    `;

    item.addEventListener('click', () => openChatWith(user, item));
    return item;
}

// === PRESENCE (онлайн/оффлайн) ===
function setupPresence() {
    db.from('profiles')
        .update({ is_online: true, last_seen: new Date().toISOString() })
        .eq('id', currentUser.id);

    presenceChannel = db
        .channel('presence')
        .on('presence', { event: 'sync' }, () => {
            loadAllUsers();
        })
        .on('presence', { event: 'join' }, ({ key }) => {
            console.log('Пользователь онлайн:', key);
        })
        .on('presence', { event: 'leave' }, ({ key }) => {
            console.log('Пользователь оффлайн:', key);
            loadAllUsers();
        })
        .subscribe(async (status) => {
            if (status === 'SUBSCRIBED') {
                await presenceChannel.track({ user_id: currentUser.id });
            }
        });

    setInterval(() => {
        db.from('profiles')
            .update({ last_seen: new Date().toISOString() })
            .eq('id', currentUser.id);
    }, 30000);

    window.addEventListener('beforeunload', () => {
        db.from('profiles')
            .update({ is_online: false })
            .eq('id', currentUser.id);
    });
}

// === ГАЛОЧКИ СТАТУСОВ ===
function getStatusSVG(status) {
    const svgs = {
        sent: `<svg viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
        delivered: `<svg viewBox="0 0 24 24" fill="none" stroke="#aaa" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 6 7 17 2 12"></polyline><polyline points="22 6 11 17 8 14" stroke="#aaa"></polyline></svg>`,
        read: `<svg viewBox="0 0 24 24" fill="none" stroke="#4caf50" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 6 7 17 2 12"></polyline><polyline points="22 6 11 17 8 14" stroke="#4caf50"></polyline></svg>`
    };
    return svgs[status] || svgs.sent;
}

// === РЕНДЕР СООБЩЕНИЯ ===
function renderMessage(msg) {
    const container = document.getElementById('chatMessages');
    const isOwn = msg.sender_id === currentUser.id;

    const div = document.createElement('div');
    div.className = 'message ' + (isOwn ? 'own' : 'other');
    div.dataset.messageId = msg.id;

    let content = '';
    if (msg.attachment_url) {
        if (msg.attachment_type === 'image') {
            content += `<img class="message-image" src="${msg.attachment_url}" onclick="openImageModal('${msg.attachment_url}')">`;
        } else {
            content += `<a href="${msg.attachment_url}" target="_blank" style="color: inherit; text-decoration: underline;">📎 Файл</a><br>`;
        }
    }
    if (msg.body) content += msg.body;

    const time = new Date(msg.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    let statusHtml = '';
    if (isOwn) {
        const status = msg.status || 'sent';
        statusHtml = `<span class="msg-status ${status}">${getStatusSVG(status)}</span>`;
    }

    content += `<div class="message-meta">${time}${statusHtml}`;

    if (isOwn) {
        content += ` <span class="delete-msg" onclick="deleteMessage('${msg.id}')" title="Удалить">🗑️</span>`;
    }
    content += `</div>`;

    div.innerHTML = content;
    container.appendChild(div);
}

// === ЗАГРУЗКА СООБЩЕНИЙ ===
async function loadMessages() {
    if (!currentChat) return;

    const { data: messages, error } = await db
        .from('messages')
        .select('*')
        .eq('conversation_id', currentChat.id)
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Ошибка загрузки сообщений:', error);
        return;
    }

    const container = document.getElementById('chatMessages');
    container.innerHTML = '';

    if (!messages || messages.length === 0) {
        container.innerHTML = '<div class="empty-chat">Напишите первое сообщение!</div>';
        return;
    }

    messages.forEach(msg => renderMessage(msg));
    container.scrollTop = container.scrollHeight;
}

window.deleteMessage = async (messageId) => {
    if (!confirm('Удалить сообщение?')) return;

    const { error } = await db
        .from('messages')
        .delete()
        .eq('id', messageId)
        .eq('sender_id', currentUser.id);

    if (error) {
        console.error('Ошибка удаления:', error);
        alert('Ошибка: ' + error.message);
    } else {
        const msgEl = document.querySelector(`[data-message-id="${messageId}"]`);
        if (msgEl) msgEl.remove();
        showToast('Сообщение удалено');
    }
};

window.openImageModal = (imageUrl) => {
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    modal.innerHTML = `<img src="${imageUrl}" alt="">`;
    modal.addEventListener('click', () => modal.remove());
    document.body.appendChild(modal);
};

function subscribeToMessages() {
    if (messagesSubscription) {
        db.removeChannel(messagesSubscription);
        messagesSubscription = null;
    }

    messagesSubscription = db
        .channel('messages-' + currentChat.id)
        .on('postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'messages', filter: 'conversation_id=eq.' + currentChat.id },
            (payload) => {
                renderMessage(payload.new);
                const container = document.getElementById('chatMessages');
                container.scrollTop = container.scrollHeight;

                if (currentSettings?.sounds && payload.new.sender_id !== currentUser.id) {
                    playNotificationSound();
                }
            }
        )
        .on('postgres_changes',
            { event: 'DELETE', schema: 'public', table: 'messages', filter: 'conversation_id=eq.' + currentChat.id },
            (payload) => {
                const msgEl = document.querySelector(`[data-message-id="${payload.old.id}"]`);
                if (msgEl) msgEl.remove();
            }
        )
        .subscribe((status) => {
            if (status === 'CHANNEL_ERROR') {
                console.error('Ошибка канала, переподключаемся...');
                setTimeout(() => subscribeToMessages(), 3000);
            }
        });
}

function subscribeToMessageStatus() {
    if (!currentChat) return;

    db.channel('status-' + currentChat.id)
        .on('postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'messages', filter: 'conversation_id=eq.' + currentChat.id },
            (payload) => {
                const msgEl = document.querySelector(`[data-message-id="${payload.new.id}"]`);
                if (msgEl) {
                    const statusEl = msgEl.querySelector('.msg-status');
                    if (statusEl) {
                        statusEl.className = 'msg-status ' + payload.new.status;
                        statusEl.innerHTML = getStatusSVG(payload.new.status);
                    }
                }
            }
        )
        .subscribe();
}

async function markMessagesAsRead() {
    if (!currentChat) return;

    await db
        .from('messages')
        .update({ status: 'read' })
        .eq('conversation_id', currentChat.id)
        .eq('sender_id', currentChat.otherUserId)
        .neq('status', 'read');
}

function playNotificationSound() {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OihUBELTKXh8bllHAU2kNbxz4AzCCFvvfLajzsKFWC06OyrWBUIQ5zd8sFuJAUuhM/z24k2CBhku+zooVARC0yl4fG5ZRwFNpDW8c+AMwghb73y2o87ChVgtOjsq1gVCEOc3fLBbiQFLobP89uJNggYZLvs6KFQEQtMpeHxuWUcBTaQ1vHPgDMI');
    audio.volume = 0.3;
    audio.play().catch(() => {});
}

async function sendMessage(body, attachmentType, attachmentUrl) {
    if (!currentChat) return;

    const { data, error } = await db.from('messages').insert({
        conversation_id: currentChat.id,
        sender_id: currentUser.id,
        body: body || null,
        attachment_type: attachmentType || null,
        attachment_url: attachmentUrl || null,
        status: 'sent'
    }).select().single();

    if (error) {
        console.error('Ошибка отправки:', error);
        alert('Ошибка отправки: ' + error.message);
    } else {
        setTimeout(async () => {
            await db.from('messages').update({ status: 'delivered' }).eq('id', data.id);
        }, 1000);
    }
}

document.getElementById('sendBtn').addEventListener('click', () => {
    const input = document.getElementById('messageInput');
    const text = input.value.trim();
    if (!text) return;
    sendMessage(text, null, null);
    input.value = '';
});

document.getElementById('messageInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const input = document.getElementById('messageInput');
        const text = input.value.trim();
        if (!text) return;
        sendMessage(text, null, null);
        input.value = '';
    }
});

// === ОТПРАВКА ФАЙЛОВ ===
const attachBtn = document.getElementById('attachBtn');
const fileInput = document.getElementById('fileInput');

attachBtn.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
        alert('Файл слишком большой (макс. 5 МБ)');
        return;
    }

    attachBtn.disabled = true;
    attachBtn.textContent = '⏳';

    const ext = file.name.split('.').pop();
    const fileName = currentUser.id + '/' + Date.now() + '.' + ext;
    const isImage = file.type.startsWith('image/');

    const { error: uploadError } = await db.storage
        .from('attachments')
        .upload(fileName, file);

    if (uploadError) {
        console.error('Ошибка загрузки файла:', uploadError);
        alert('Ошибка загрузки: ' + uploadError.message);
        attachBtn.disabled = false;
        attachBtn.textContent = '📎';
        return;
    }

    const { data: { publicUrl } } = db.storage
        .from('attachments')
        .getPublicUrl(fileName);

    await sendMessage(null, isImage ? 'image' : 'file', publicUrl);

    attachBtn.disabled = false;
    attachBtn.textContent = '📎';
    fileInput.value = '';
});

// === ПОИСК (с проверкой на null!) ===
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

if (searchInput && searchResults) {
    searchInput.addEventListener('input', async (e) => {
        const query = e.target.value.trim().toLowerCase();
        if (query.length < 1) {
            searchResults.innerHTML = '';
            return;
        }

        const result = await db
            .from('profiles')
            .select('id, username, avatar_url, display_id')
            .or(`username.ilike.%${query}%,display_id.ilike.%${query}%`)
            .neq('id', currentUser.id)
            .limit(10);

        const users = result.data || [];

        if (!users || users.length === 0) {
            searchResults.innerHTML = '<div class="list-empty">Никого не найдено</div>';
            return;
        }

        searchResults.innerHTML = users.map(u => `
            <div class="search-result-item" data-id="${u.id}" data-name="${u.username}" data-display="${u.display_id}">
                <div class="search-result-avatar">
                    ${u.avatar_url ? `<img src="${u.avatar_url}" alt="">` : (u.username || '?')[0].toUpperCase()}
                </div>
                <div class="search-result-info">
                    <div class="search-result-name">${u.username}</div>
                    <div class="search-result-id">${u.display_id}</div>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.search-result-item').forEach(el => {
            el.addEventListener('click', async () => {
                const otherUser = {
                    id: el.dataset.id,
                    username: el.dataset.name,
                    display_id: el.dataset.display
                };
                await openChatWith(otherUser, null);
            });
        });
    });
}

// === АВАТАРКА ===
const profileAvatar = document.getElementById('profileAvatar');
const avatarInput = document.getElementById('avatarInput');

profileAvatar.addEventListener('click', () => avatarInput.click());

avatarInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
        alert('Файл слишком большой (макс. 2 МБ)');
        return;
    }

    const fileName = currentUser.id + '/' + Date.now() + '.' + file.name.split('.').pop();
    const { error } = await db.storage.from('avatars').upload(fileName, file, { upsert: true });

    if (error) {
        alert('Ошибка загрузки: ' + error.message);
        return;
    }

    const { data: { publicUrl } } = db.storage.from('avatars').getPublicUrl(fileName);

    const { error: updateError } = await db
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', currentUser.id);

    if (updateError) {
        alert('Аватар загружен, но не сохранился: ' + updateError.message);
        return;
    }

    const avatarHtml = `<img src="${publicUrl}" alt="">`;
    profileAvatar.innerHTML = avatarHtml;
    userIconBtn.innerHTML = avatarHtml;
    if (currentProfile) currentProfile.avatar_url = publicUrl;
    showToast('Аватар сохранён!');
});

// === СОХРАНЕНИЕ ИМЕНИ ===
document.getElementById('saveUsernameBtn').addEventListener('click', async () => {
    const newName = document.getElementById('editUsername').value.trim();
    if (!newName) { alert('Введите имя'); return; }

    const btn = document.getElementById('saveUsernameBtn');
    btn.disabled = true;
    btn.textContent = '...';

    const { error } = await db.from('profiles').update({ username: newName }).eq('id', currentUser.id);

    if (error) {
        alert('Ошибка: ' + error.message);
    } else {
        document.getElementById('profileName').textContent = newName;
        const avatarLetterEl = document.getElementById('avatarLetter');
        if (avatarLetterEl) avatarLetterEl.textContent = newName[0].toUpperCase();
        userIconBtn.textContent = newName[0].toUpperCase();
        showToast('Имя изменено!');
    }

    btn.disabled = false;
    btn.textContent = 'Сохранить';
});

// === КОПИРОВАНИЕ ID ===
document.getElementById('profileId').addEventListener('click', () => {
    const id = currentProfile?.display_id || '???';
    navigator.clipboard.writeText(id);
    showToast('ID скопирован: ' + id);
});

// === ВЫХОД ===
document.getElementById('logoutBtn').addEventListener('click', async () => {
    await db.from('profiles').update({ is_online: false }).eq('id', currentUser.id);
    await db.auth.signOut();
    location.reload();
});

// === УВЕДОМЛЕНИЯ ===
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

// === ОТКРЫТЬ ЧАТ ===
async function openChatWith(otherUser, contactEl) {
    document.querySelectorAll('.contact-item').forEach(a => a.classList.remove('active'));
    if (contactEl) contactEl.classList.add('active');

    const { data: myMemberships } = await db
        .from('conversation_members')
        .select('conversation_id')
        .eq('user_id', currentUser.id);

    let chatId = null;

    if (myMemberships) {
        for (const m of myMemberships) {
            const { data: members } = await db
                .from('conversation_members')
                .select('user_id')
                .eq('conversation_id', m.conversation_id);

            if (members && members.length === 2 &&
                members.some(x => x.user_id === otherUser.id)) {
                chatId = m.conversation_id;
                break;
            }
        }
    }

    if (!chatId) {
        const { data: newChat, error: chatError } = await db
            .from('conversations')
            .insert({ is_group: false, title: otherUser.username })
            .select()
            .single();

        if (chatError) {
            alert('Ошибка создания чата: ' + chatError.message);
            return;
        }

        await db.from('conversation_members').insert([
            { conversation_id: newChat.id, user_id: currentUser.id },
            { conversation_id: newChat.id, user_id: otherUser.id }
        ]);

        chatId = newChat.id;
    }

    currentChat = { id: chatId, title: otherUser.username, otherUserId: otherUser.id, otherUserName: otherUser.username };

    const { data: alias } = await db
        .from('contact_aliases')
        .select('alias')
        .eq('user_id', currentUser.id)
        .eq('contact_id', otherUser.id)
        .single();

    const displayName = alias?.alias || otherUser.username;
    document.getElementById('chatTitle').textContent = displayName + ' (' + (otherUser.display_id || '???') + ')';
    document.getElementById('headerActions').style.display = 'flex';
    document.getElementById('inputArea').style.display = 'flex';
    document.getElementById('inputArea').classList.add('active');

    await loadMessages();
    subscribeToMessages();
    await markMessagesAsRead();
    subscribeToMessageStatus();
    closePanels();
}

// === ПРОФИЛЬ СОБЕСЕДНИКА ===
window.openUserProfile = async (userId) => {
    const { data: profile } = await db
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (!profile) return;

    const modal = document.createElement('div');
    modal.className = 'profile-modal';

    const verifiedBadge = profile.verified ? '<div class="profile-modal-verified"></div>' : '';

    modal.innerHTML = `
        <div class="profile-modal-content">
            <div class="profile-modal-avatar">
                ${profile.avatar_url ? `<img src="${profile.avatar_url}" alt="">` : (profile.username || '?')[0].toUpperCase()}
                ${verifiedBadge}
            </div>
            <div class="profile-modal-name">${profile.username}</div>
            <div class="profile-modal-id">${profile.display_id || '???'}</div>
            ${profile.bio ? `<div class="profile-modal-bio">${profile.bio}</div>` : ''}
            <div class="profile-modal-actions">
                <button class="profile-modal-close" onclick="renameContact('${userId}')">✏️ Переименовать</button>
                <button class="profile-modal-close" onclick="this.closest('.profile-modal').remove()">Закрыть</button>
            </div>
        </div>
    `;
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
    document.body.appendChild(modal);
};

// === МОДАЛЬНОЕ ОКНО ПЕРЕИМЕНОВАНИЯ ===
window.renameContact = (contactId) => {
    // Закрываем модалку профиля если открыта
    document.querySelector('.profile-modal')?.remove();
    
    const modal = document.createElement('div');
    modal.className = 'rename-modal';
    modal.innerHTML = `
        <div class="rename-modal-content">
            <h3>✏️ Переименовать контакт</h3>
            <input type="text" id="renameInput" placeholder="Новое имя..." maxlength="30">
            <div class="rename-modal-buttons">
                <button class="rename-cancel">Отмена</button>
                <button class="rename-save">Сохранить</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const input = document.getElementById('renameInput');
    input.focus();
    
    // Сохранить
    modal.querySelector('.rename-save').addEventListener('click', async () => {
        const newAlias = input.value.trim();
        if (!newAlias) {
            input.style.borderColor = '#ef5350';
            return;
        }
        
        const { error } = await db
            .from('contact_aliases')
            .upsert({
                user_id: currentUser.id,
                contact_id: contactId,
                alias: newAlias
            });
        
        if (error) {
            alert('Ошибка: ' + error.message);
            return;
        }
        
        showToast('Контакт переименован!');
        modal.remove();
        loadAllUsers();
    });
    
    // Отмена
    modal.querySelector('.rename-cancel').addEventListener('click', () => {
        modal.remove();
    });
    
    // Enter = сохранить
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            modal.querySelector('.rename-save').click();
        }
    });
    
    // Клик вне модалки = закрыть
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
};

// === ОЧИСТКА ЧАТА ===
window.clearChat = async () => {
    if (!currentChat) return;
    if (!confirm('Очистить чат? Сообщения удалятся только у тебя.')) return;

    const { error } = await db
        .from('messages')
        .delete()
        .eq('conversation_id', currentChat.id);

    if (error) {
        alert('Ошибка: ' + error.message);
        return;
    }

    await loadMessages();
    showToast('Чат очищен!');
};

// === МОДАЛКА КАБИНЕТА ===
async function openCabinetModal() {
    if (!currentProfile) return;

    const { count: msgCount } = await db
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('sender_id', currentUser.id);

    const { count: chatCount } = await db
        .from('conversation_members')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', currentUser.id);

    const modal = document.createElement('div');
    modal.className = 'cabinet-modal';

    const verifiedBadge = currentProfile.verified
        ? '<span style="color: #5c6bc0; font-size: 20px;">✓</span>'
        : '';

    modal.innerHTML = `
        <div class="cabinet-modal-content">
            <div class="cabinet-header">
                <h2>👤 Кабинет</h2>
                <button class="cabinet-close" onclick="this.closest('.cabinet-modal').remove()">✕</button>
            </div>

            <div class="cabinet-profile">
                <div class="cabinet-avatar">
                    ${currentProfile.avatar_url
                        ? `<img src="${currentProfile.avatar_url}" alt="">`
                        : (currentProfile.username || '?')[0].toUpperCase()}
                </div>
                <div class="cabinet-name">
                    ${currentProfile.username} ${verifiedBadge}
                </div>
                <div class="cabinet-id" onclick="copyCabinetId()" title="Нажми, чтобы скопировать">
                    ID: ${currentProfile.display_id || '???'}
                </div>
                ${currentProfile.bio
                    ? `<div class="cabinet-bio">"${currentProfile.bio}"</div>`
                    : ''}
            </div>

            <div class="cabinet-stats">
                <div class="stat-card">
                    <div class="stat-value">${msgCount || 0}</div>
                    <div class="stat-label">Сообщений</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${chatCount || 0}</div>
                    <div class="stat-label">Чатов</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${currentProfile.is_online ? '🟢' : '⚫'}</div>
                    <div class="stat-label">Статус</div>
                </div>
            </div>

            <div class="cabinet-actions">
                <button class="cabinet-btn cabinet-btn-primary" onclick="openRightPanelFromModal()">
                    ⚙️ Настройки
                </button>
                <button class="cabinet-btn cabinet-btn-secondary" onclick="editBioFromModal()">
                    ✏️ Изменить bio
                </button>
                <button class="cabinet-btn cabinet-btn-secondary" onclick="changeAvatarFromModal()">
                    🖼️ Сменить аватар
                </button>
                <button class="cabinet-btn cabinet-btn-danger" onclick="logoutFromModal()">
                    🚪 Выйти
                </button>
            </div>
        </div>
    `;

    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });

    document.body.appendChild(modal);
}

window.copyCabinetId = () => {
    const id = currentProfile?.display_id || '???';
    navigator.clipboard.writeText(id);
    showToast('ID скопирован: ' + id);
};

window.openRightPanelFromModal = () => {
    document.querySelector('.cabinet-modal')?.remove();
    openPanel(rightPanel);
};

window.editBioFromModal = () => {
    document.querySelector('.cabinet-modal')?.remove();
    openPanel(rightPanel);
    setTimeout(() => {
        document.getElementById('profileBio').focus();
    }, 400);
};

window.changeAvatarFromModal = () => {
    document.querySelector('.cabinet-modal')?.remove();
    document.getElementById('avatarInput').click();
};

window.logoutFromModal = async () => {
    if (!confirm('Выйти из аккаунта?')) return;
    document.querySelector('.cabinet-modal')?.remove();
    await db.from('profiles').update({ is_online: false }).eq('id', currentUser.id);
    await db.auth.signOut();
    location.reload();
};

// === АНИМАЦИЯ КНОПКИ ОТПРАВКИ ===
document.getElementById('sendBtn').addEventListener('mousedown', function() {
    this.style.transform = 'scale(0.95)';
});
document.getElementById('sendBtn').addEventListener('mouseup', function() {
    this.style.transform = 'scale(1)';
});
document.getElementById('sendBtn').addEventListener('mouseleave', function() {
    this.style.transform = 'scale(1)';
});

// === ПРОВЕРКА ПРИ ЗАГРУЗКЕ ===
db.auth.onAuthStateChange((event, session) => {
    if (isAppInitialized) return;

    if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session) {
        isAppInitialized = true;
        currentUser = session.user;
        authScreen.style.display = 'none';
        app.style.display = 'flex';

        userIconBtn.textContent = '?';
        const profileNameEl = document.getElementById('profileName');
        const profileIdEl = document.getElementById('profileId');
        if (profileNameEl) profileNameEl.textContent = 'Загрузка...';
        if (profileIdEl) profileIdEl.textContent = '...';

        loadProfile().then(() => {
            loadSettings();
            loadAllUsers();
            setupPresence();
        });
    } else if (event === 'SIGNED_OUT') {
        isAppInitialized = false;
        location.reload();
    }
});