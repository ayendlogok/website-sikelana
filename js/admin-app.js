const AUTH_URL = 'api/auth.php';
const NEWS_URL = 'api/berita.php';

const loginContainer = document.getElementById('login-container');
const dashboardContainer = document.getElementById('dashboard-container');
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const errorMsg = document.getElementById('error-msg');
const logoutBtn = document.getElementById('logout-btn');

const newsForm = document.getElementById('news-form');
const newsTableBody = document.getElementById('news-table-body');
const loader = document.getElementById('news-loader');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-news-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const imagePreviewContainer = document.getElementById('image-preview-container');
const imagePreview = document.getElementById('image-preview');

let currentNewsId = null;

const checkAuth = async () => {
    try {
        const response = await fetch(`${AUTH_URL}?action=check`);
        const data = await response.json();
        if (data.status === 'success') {
            loginContainer.style.display = 'none';
            dashboardContainer.style.display = 'flex';
            loadNews();
        } else {
            loginContainer.style.display = 'block';
            dashboardContainer.style.display = 'none';
        }
    } catch (error) {
        console.error("Auth check failed:", error);
    }
};

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = emailInput.value;
    const password = passwordInput.value;
    errorMsg.style.display = 'none';
    const btn = document.getElementById('login-btn');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Loading...';
    btn.disabled = true;

    try {
        const response = await fetch(`${AUTH_URL}?action=login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (data.status === 'success') {
            checkAuth();
        } else {
            errorMsg.textContent = data.message;
            errorMsg.style.display = 'block';
        }
    } catch (error) {
        errorMsg.textContent = 'Login gagal: ' + error.message;
        errorMsg.style.display = 'block';
    } finally {
        btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Login';
        btn.disabled = false;
    }
});

logoutBtn.addEventListener('click', async () => {
    try {
        await fetch(`${AUTH_URL}?action=logout`);
        checkAuth();
    } catch (error) {
        console.error("Logout failed:", error);
    }
});

const loadNews = async () => {
    loader.style.display = 'block';
    newsTableBody.innerHTML = '';
    try {
        const response = await fetch(`${NEWS_URL}?action=get_all`);
        const data = await response.json();
        
        if (data.status !== 'success' || !data.data || data.data.length === 0) {
            newsTableBody.innerHTML = '<tr><td colspan="3" align="center">Belum ada berita.</td></tr>';
            loader.style.display = 'none';
            return;
        }

        data.data.forEach((news) => {
            const tr = document.createElement('tr');
            
            const dateObj = new Date(news.date);
            const dateFormatted = dateObj.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
            
            const imgTd = document.createElement('td');
            imgTd.innerHTML = news.image ? `<img src="${news.image}" alt="Header">` : '<div style="width:80px;height:60px;background:#eee;display:flex;align-items:center;justify-content:center;color:#999;font-size:12px;border-radius:4px;">No Image</div>';
            
            const infoTd = document.createElement('td');
            infoTd.innerHTML = `
                <div style="font-weight: 600; color: var(--primary); margin-bottom: 0.2rem;">${news.title}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">
                    <i class="fa-regular fa-calendar"></i> ${dateFormatted} &nbsp;|&nbsp;
                    <i class="fa-regular fa-user"></i> ${news.author}
                </div>
            `;
            
            const actionTd = document.createElement('td');
            
            const editBtn = document.createElement('button');
            editBtn.className = 'action-btn btn-edit';
            editBtn.innerHTML = '<i class="fa-solid fa-pen"></i> Edit';
            editBtn.onclick = () => fillEditForm(news.id, news);
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'action-btn btn-delete';
            deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i> Hapus';
            deleteBtn.onclick = () => deleteNews(news.id, news.title);
            
            actionTd.appendChild(editBtn);
            actionTd.appendChild(deleteBtn);
            
            tr.appendChild(imgTd);
            tr.appendChild(infoTd);
            tr.appendChild(actionTd);
            
            newsTableBody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error loading news: ", error);
        newsTableBody.innerHTML = `<tr><td colspan="3" align="center" style="color:red;">Error mengambil data: ${error.message}</td></tr>`;
    } finally {
        loader.style.display = 'none';
    }
};

newsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
    submitBtn.disabled = true;

    try {
        const formData = new FormData();
        formData.append('title', document.getElementById('news-title').value);
        formData.append('author', document.getElementById('news-author').value);
        formData.append('date', document.getElementById('news-date').value);
        formData.append('content', document.getElementById('news-content').value);
        
        const imageFile = document.getElementById('news-image').files[0];
        if (imageFile) {
            formData.append('image', imageFile);
        }

        let url = `${NEWS_URL}?action=create`;
        if (currentNewsId) {
            url = `${NEWS_URL}?action=update`;
            formData.append('id', currentNewsId);
        }

        const response = await fetch(url, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        if (data.status === 'success') {
            alert(data.message);
            resetForm();
            loadNews();
        } else {
            alert('Gagal menyimpan: ' + data.message);
        }

    } catch (error) {
        console.error("Error saving document: ", error);
        alert('Terjadi kesalahan: ' + error.message);
    } finally {
        resetSubmitBtn();
    }
});

const fillEditForm = (id, data) => {
    currentNewsId = id;
    document.getElementById('news-title').value = data.title;
    document.getElementById('news-author').value = data.author;
    document.getElementById('news-date').value = data.date;
    document.getElementById('news-content').value = data.content;
    
    if (data.image) {
        imagePreview.src = data.image;
        imagePreviewContainer.style.display = 'block';
    } else {
        imagePreviewContainer.style.display = 'none';
        imagePreview.src = '';
    }

    formTitle.textContent = 'Edit Berita';
    formTitle.style.color = 'var(--accent)';
    submitBtn.innerHTML = '<i class="fa-solid fa-save"></i> Update Berita';
    submitBtn.style.background = 'var(--accent)';
    cancelEditBtn.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

const deleteNews = async (id, title) => {
    if (confirm(`Apakah Anda yakin ingin menghapus berita:\n"${title}"?`)) {
        try {
            const response = await fetch(`${NEWS_URL}?action=delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const data = await response.json();
            
            if (data.status === 'success') {
                alert('Berita berhasil dihapus.');
                loadNews();
                if (currentNewsId == id) resetForm();
            } else {
                alert('Gagal menghapus: ' + data.message);
            }
        } catch (error) {
            console.error("Error deleting document: ", error);
            alert('Gagal menghapus berita: ' + error.message);
        }
    }
};

const resetForm = () => {
    newsForm.reset();
    currentNewsId = null;
    imagePreviewContainer.style.display = 'none';
    imagePreview.src = '';
    
    formTitle.textContent = 'Tambah Berita Baru';
    formTitle.style.color = 'var(--primary)';
    
    resetSubmitBtn();
    cancelEditBtn.style.display = 'none';
};

const resetSubmitBtn = () => {
    submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Publish Berita';
    submitBtn.disabled = false;
    submitBtn.style.background = 'var(--primary)';
};

cancelEditBtn.addEventListener('click', resetForm);

document.getElementById('news-image').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            imagePreview.src = e.target.result;
            imagePreviewContainer.style.display = 'block';
        }
        reader.readAsDataURL(file);
    } else if (!currentNewsId) {
        imagePreviewContainer.style.display = 'none';
    }
});

document.getElementById('news-date').valueAsDate = new Date();
checkAuth();
