document.addEventListener('DOMContentLoaded', function() {
    loadUserProfile();
});

async function loadUserProfile() {
    try {
        const response = await fetch('/api/user/current');
        if (response.ok) {
            const user = await response.json();
            renderUserProfile(user);
        } else {
            throw new Error('Ошибка загрузки профиля');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        document.getElementById('userProfile').innerHTML = `
            <div class="alert alert-danger">Ошибка загрузки профиля</div>
        `;
    }
}

function renderUserProfile(user) {
    document.getElementById('userInfo').textContent = user.username;

    document.getElementById('userProfile').innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h5>Основная информация</h5>
                <table class="table table-bordered">
                    <tr>
                        <th>Имя пользователя:</th>
                        <td>${user.username}</td>
                    </tr>
                    <tr>
                        <th>Email:</th>
                        <td>${user.email}</td>
                    </tr>
                </table>
            </div>
            <div class="col-md-6">
                <h5>Роли</h5>
                <div>
                    ${user.roles.map(role =>
        `<span class="badge bg-success me-1">${role.name}</span>`
    ).join('')}
                </div>
            </div>
        </div>
        <div class="mt-3">
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                Это ваша личная страница. Для управления пользователями перейдите в 
                <a href="/admin" class="alert-link">панель администратора</a>.
            </div>
        </div>
    `;
}