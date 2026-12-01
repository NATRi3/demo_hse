const form = document.querySelector('#note-form');
const textarea = document.querySelector('#note-text');
const submitButton = document.querySelector('#submit-note');
const formStatus = document.querySelector('#form-status');
const listStatus = document.querySelector('#list-status');
const noteList = document.querySelector('#note-list');
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
});

function renderNotes(notes) {
    const items = notes.map((note) => {
        const item = document.createElement('li');
        const text = document.createElement('p');
        const time = document.createElement('time');

        text.textContent = note.text;
        time.dateTime = note.createdAt;
        time.textContent = dateFormat.format(new Date(note.createdAt));
        item.append(text, time);
        return item;
    });

    noteList.replaceChildren(...items);
    listStatus.textContent = notes.length === 0 ? 'Пока нет заметок.' : '';
}

async function loadNotes() {
    try {
        const response = await fetch('api/notes', { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        renderNotes(await response.json());
    } catch {
        listStatus.textContent = 'Не удалось загрузить список. Обновите страницу.';
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = textarea.value.trim();
    if (!text) {
        formStatus.textContent = 'Введите текст заметки.';
        textarea.focus();
        return;
    }

    submitButton.disabled = true;
    textarea.readOnly = true;
    formStatus.textContent = 'Сохраняем…';

    try {
        const response = await fetch('api/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text }),
        });

        if (response.status === 400) {
            formStatus.textContent = 'Введите от 1 до 240 символов.';
            return;
        }
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        form.reset();
        formStatus.textContent = 'Заметка сохранена.';
        await loadNotes();
    } catch {
        formStatus.textContent = 'Не удалось подтвердить сохранение. Проверьте список заметок.';
    } finally {
        submitButton.disabled = false;
        textarea.readOnly = false;
        textarea.focus();
    }
});

loadNotes().then(() => {
    submitButton.disabled = false;
});
