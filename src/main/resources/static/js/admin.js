const API_BASE = '/api/admin';
let allRoles = [];
let editModal = null;

document.addEventListener('DOMContentLoaded', function() {
    editModal = new bootstrap.Modal(document.getElementById('editUserModal'));
    loadCurrentUser();
    loadRoles();
    loadUsers();

    // Обработчик формы добавления пользователя
    document.getElementById('addUserForm').addEventListener('submit', handleAddUser);
});

// Загрузка текущего пользователя
async function loadCurrentUser() {
    try {
        const response = await fetch(`${API_BASE}/current`);
        if (response.ok) {
            const user = await response.json();
            document.getElementById('currentUserInfo').textContent =
                `Администратор: ${user.username}`;
        }
    } catch (error) {
        console.error('Ошибка загрузки текущего пользователя:', error);
    }
}

// Загрузка всех ролей
async function loadRoles() {
    try {
        const response = await fetch(`${API_BASE}/roles`);
        if (response.ok) {
            allRoles = await response.json();
            renderRoleSelects();
        }
    } catch (error) {
        console.error('Ошибка загрузки ролей:', error);
        showAlert('Ошибка загрузки ролей', 'danger');
    }
}

// Загрузка всех пользователей
async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE}/users`);
        if (response.ok) {
            const users = await response.json();
            renderUsersTable(users);
        } else {
            throw new Error('Ошибка загрузки пользователей');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert('Ошибка загрузки пользователей', 'danger');
    }
}

// Отображение пользователей в таблице
function renderUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">Пользователи не найдены</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>
                ${user.roles.map(role =>
        `<span class="badge bg-primary role-badge me-1">${role.name.replace('ROLE_', '')}</span>`
    ).join('')}
            </td>
            <td class="action-buttons">
                <button class="btn btn-warning btn-sm me-1" onclick="openEditModal(${user.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Заполнение select'ов ролями
function renderRoleSelects() {
    const roleSelects = document.querySelectorAll('select[id="roles"], select[id="editRoles"]');

    roleSelects.forEach(select => {
        select.innerHTML = allRoles.map(role =>
            `<option value="${role.name}">${role.name.replace('ROLE_', '')}</option>`
        ).join('');

        // Делаем multiple select
        select.multiple = true;
    });
}

// Обработчик добавления пользователя
async function handleAddUser(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const selectedRoles = Array.from(document.getElementById('roles').selectedOptions)
        .map(option => option.value);

    const userData = {
        username: formData.get('username'),
        password: formData.get('password'),
        email: formData.get('email'),
        roles: selectedRoles.map(roleName => ({ name: roleName }))
    };

    try {
        const response = await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            showAlert('Пользователь успешно создан', 'success');
            event.target.reset();
            // Сбрасываем выбор ролей
            document.getElementById('roles').selectedIndex = -1;
            loadUsers();
        } else {
            const errorText = await response.text();
            throw new Error(errorText || 'Ошибка создания пользователя');
        }
    } catch (error) {
        console.error('Ошибка создания пользователя:', error);
        showAlert(error.message || 'Ошибка создания пользователя', 'danger');
    }
}

// Открытие модального окна редактирования
async function openEditModal(userId) {
    try {
        const response = await fetch(`${API_BASE}/users/${userId}`);
        if (response.ok) {
            const user = await response.json();

            document.getElementById('editUserId').value = user.id;
            document.getElementById('editUsername').value = user.username;
            document.getElementById('editEmail').value = user.email;
            document.getElementById('editPassword').value = '';

            // Устанавливаем выбранные роли
            const editRolesSelect = document.getElementById('editRoles');
            Array.from(editRolesSelect.options).forEach(option => {
                option.selected = user.roles.some(role => role.name === option.value);
            });

            editModal.show();
        } else {
            throw new Error('Ошибка загрузки пользователя');
        }
    } catch (error) {
        console.error('Ошибка загрузки пользователя:', error);
        showAlert('Ошибка загрузки данных пользователя', 'danger');
    }
}

// Сохранение изменений пользователя
async function saveUserChanges() {
    const userId = document.getElementById('editUserId').value;
    const selectedRoles = Array.from(document.getElementById('editRoles').selectedOptions)
        .map(option => option.value);

    const userData = {
        username: document.getElementById('editUsername').value,
        email: document.getElementById('editEmail').value,
        password: document.getElementById('editPassword').value || null,
        roles: selectedRoles.map(roleName => ({ name: roleName }))
    };

    try {
        const response = await fetch(`${API_BASE}/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            showAlert('Пользователь успешно обновлен', 'success');
            editModal.hide();
            loadUsers();
        } else {
            const errorText = await response.text();
            throw new Error(errorText || 'Ошибка обновления пользователя');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert(error.message || 'Ошибка обновления пользователя', 'danger');
    }
}

// Удаление пользователя
async function deleteUser(userId) {
    if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/users/${userId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('Пользователь успешно удален', 'success');
            loadUsers();
        } else {
            const errorText = await response.text();
            throw new Error(errorText || 'Ошибка удаления пользователя');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showAlert(error.message || 'Ошибка удаления пользователя', 'danger');
    }
}

// Показать уведомление
function showAlert(message, type) {
    const alertsContainer = document.getElementById('alertsContainer');
    const alertId = 'alert-' + Date.now();

    const alertHTML = `
        <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show alert-auto-hide">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

    alertsContainer.insertAdjacentHTML('beforeend', alertHTML);

    // Автоматическое скрытие через 5 секунд
    setTimeout(() => {
        const alertElement = document.getElementById(alertId);
        if (alertElement) {
            alertElement.remove();
        }
    }, 5000);
}