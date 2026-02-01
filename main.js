// ===== Variabel dan Konstanta =====
const books = [];
const RENDER_EVENT = 'render-book';
const STORAGE_KEY = 'BOOKSHELF_APPS';

// ===== Mengecek Dukungan Storage =====
function isStorageExist() {
  if (typeof (Storage) === undefined) {
    alert('Browser kamu tidak mendukung local storage');
    return false;
  }
  return true;
}

// ===== Generate ID Buku =====
function generateId() {
  return +new Date();
}

// ===== Membuat Objek Buku =====
function generateBookObject(id, title, author, year, isComplete) {
  return { id, title, author, year, isComplete };
}

// ===== Mencari Buku Berdasarkan ID =====
function findBook(bookId) {
  return books.find((book) => book.id === bookId);
}

// ===== Mencari Index Buku =====
function findBookIndex(bookId) {
  return books.findIndex((book) => book.id === bookId);
}

// ===== Simpan Data ke localStorage =====
function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
  }
}

// ===== Load Data dari localStorage =====
function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  if (serializedData !== null) {
    const data = JSON.parse(serializedData);
    for (const book of data) {
      books.push(book);
    }
  }
  document.dispatchEvent(new Event(RENDER_EVENT));
}

// ===== Render Buku =====
function makeBookElement(bookObject) {
  const textTitle = document.createElement('h3');
  textTitle.innerText = bookObject.title;
  textTitle.setAttribute('data-testid', 'bookItemTitle');

  const textAuthor = document.createElement('p');
  textAuthor.innerText = `Penulis: ${bookObject.author}`;
  textAuthor.setAttribute('data-testid', 'bookItemAuthor');

  const textYear = document.createElement('p');
  textYear.innerText = `Tahun: ${bookObject.year}`;
  textYear.setAttribute('data-testid', 'bookItemYear');

  const container = document.createElement('div');
  container.setAttribute('data-bookid', bookObject.id);
  container.setAttribute('data-testid', 'bookItem');

  const actionContainer = document.createElement('div');

  // Tombol Selesai / Belum Selesai
  const toggleButton = document.createElement('button');
  toggleButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
  toggleButton.innerText = bookObject.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
  toggleButton.addEventListener('click', function () {
    toggleBookStatus(bookObject.id);
  });

  // Tombol Hapus
  const deleteButton = document.createElement('button');
  deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteButton.innerText = 'Hapus Buku';
  deleteButton.addEventListener('click', function () {
    removeBook(bookObject.id);
  });

  // Tombol Edit
  const editButton = document.createElement('button');
  editButton.setAttribute('data-testid', 'bookItemEditButton');
  editButton.innerText = 'Edit Buku';
  editButton.addEventListener('click', function () {
    editBook(bookObject.id);
  });

  actionContainer.append(toggleButton, deleteButton, editButton);
  container.append(textTitle, textAuthor, textYear, actionContainer);

  return container;
}

// ===== Tambah Buku Baru =====
function addBook() {
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = parseInt(document.getElementById('bookFormYear').value);
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  const id = generateId();
  const bookObject = generateBookObject(id, title, author, year, isComplete);
  books.push(bookObject);

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// ===== Ganti Status Buku =====
function toggleBookStatus(bookId) {
  const book = findBook(bookId);
  if (!book) return;

  book.isComplete = !book.isComplete;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// ===== Hapus Buku =====
function removeBook(bookId) {
  const index = findBookIndex(bookId);
  if (index === -1) return;

  if (confirm('Yakin ingin menghapus buku ini?')) {
    books.splice(index, 1);
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
  }
}

// ===== Edit Buku =====
function editBook(bookId) {
  const book = findBook(bookId);
  if (!book) return;

  const newTitle = prompt('Judul baru:', book.title);
  const newAuthor = prompt('Penulis baru:', book.author);
  const newYear = prompt('Tahun baru:', book.year);

  if (newTitle && newAuthor && newYear) {
    book.title = newTitle;
    book.author = newAuthor;
    book.year = parseInt(newYear);
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
  }
}

// ===== Pencarian Buku =====
function searchBook() {
  const searchTitle = document.getElementById('searchBookTitle').value.toLowerCase();
  const allBooks = document.querySelectorAll('[data-testid="bookItem"]');

  for (const book of allBooks) {
    const title = book.querySelector('[data-testid="bookItemTitle"]').innerText.toLowerCase();
    book.style.display = title.includes(searchTitle) ? 'block' : 'none';
  }
}


// ===== Event Listener =====
document.addEventListener('DOMContentLoaded', function () {
  const submitForm = document.getElementById('bookForm');
  const searchForm = document.getElementById('searchBook'); // ✅ ini disesuaikan!

  submitForm.addEventListener('submit', function (event) {
    event.preventDefault();
    addBook();
  });

  searchForm.addEventListener('submit', function (event) {
    event.preventDefault(); // ✅ cegah reload
    searchBook();
  });

  if (isStorageExist()) {
    loadDataFromStorage();
  }
});

// ===== Render Buku ke Rak =====
document.addEventListener(RENDER_EVENT, function () {
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');

  incompleteBookList.innerHTML = '';
  completeBookList.innerHTML = '';

  for (const bookItem of books) {
    const bookElement = makeBookElement(bookItem);
    if (!bookItem.isComplete) incompleteBookList.append(bookElement);
    else completeBookList.append(bookElement);
  }
});
