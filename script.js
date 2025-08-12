class NotesApp {
    constructor() {
        this.notes = JSON.parse(localStorage.getItem('notes')) || [];
        this.currentNoteId = null;
        this.isEditing = false;
        this.currentTheme = localStorage.getItem('theme') || 'light';
        
        this.initializeElements();
        this.bindEvents();
        this.applyTheme();
        this.renderNotes();
    }

    initializeElements() {
        this.addNoteBtn = document.getElementById('addNoteBtn');
        this.notesContainer = document.getElementById('notesContainer');
        this.noteModal = document.getElementById('noteModal');
        this.noteForm = document.getElementById('noteForm');
        this.modalTitle = document.getElementById('modalTitle');
        this.noteTitleInput = document.getElementById('noteTitle');
        this.noteContentInput = document.getElementById('noteContent');
        this.closeModal = document.getElementById('closeModal');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.saveBtn = document.getElementById('saveBtn');
    }

    bindEvents() {
        this.addNoteBtn.addEventListener('click', () => this.openModal());
        this.closeModal.addEventListener('click', () => this.closeModalHandler());
        this.cancelBtn.addEventListener('click', () => this.closeModalHandler());
        this.noteForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Close modal when clicking outside
        this.noteModal.addEventListener('click', (e) => {
            if (e.target === this.noteModal) {
                this.closeModalHandler();
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.noteModal.style.display === 'block') {
                this.closeModalHandler();
            }
        });
    }

    openModal(noteId = null) {
        this.currentNoteId = noteId;
        this.isEditing = !!noteId;
        
        if (this.isEditing) {
            const note = this.notes.find(n => n.id === noteId);
            if (note) {
                this.modalTitle.textContent = 'Edit Note';
                this.noteTitleInput.value = note.title;
                this.noteContentInput.value = note.content;
            }
        } else {
            this.modalTitle.textContent = 'Add New Note';
            this.noteTitleInput.value = '';
            this.noteContentInput.value = '';
        }
        
        this.noteModal.style.display = 'block';
        this.noteTitleInput.focus();
    }

    closeModalHandler() {
        this.noteModal.style.display = 'none';
        this.currentNoteId = null;
        this.isEditing = false;
        this.noteForm.reset();
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        const title = this.noteTitleInput.value.trim();
        const content = this.noteContentInput.value.trim();
        
        if (!title || !content) {
            alert('Please fill in both title and content fields.');
            return;
        }
        
        if (this.isEditing) {
            this.updateNote(this.currentNoteId, title, content);
        } else {
            this.addNote(title, content);
        }
        
        this.closeModalHandler();
    }

    addNote(title, content) {
        const note = {
            id: Date.now().toString(),
            title,
            content,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.notes.unshift(note);
        this.saveToLocalStorage();
        this.renderNotes();
        
        // Show success message
        this.showNotification('Note added successfully!', 'success');
    }

    updateNote(noteId, title, content) {
        const noteIndex = this.notes.findIndex(n => n.id === noteId);
        if (noteIndex !== -1) {
            this.notes[noteIndex] = {
                ...this.notes[noteIndex],
                title,
                content,
                updatedAt: new Date().toISOString()
            };
            
            this.saveToLocalStorage();
            this.renderNotes();
            
            // Show success message
            this.showNotification('Note updated successfully!', 'success');
        }
    }

    deleteNote(noteId) {
        if (confirm('Are you sure you want to delete this note?')) {
            this.notes = this.notes.filter(n => n.id !== noteId);
            this.saveToLocalStorage();
            this.renderNotes();
            
            // Show success message
            this.showNotification('Note deleted successfully!', 'success');
        }
    }

    saveToLocalStorage() {
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }

    renderNotes() {
        if (this.notes.length === 0) {
            this.notesContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-sticky-note"></i>
                    <h3>No notes yet</h3>
                    <p>Click the "Add Note" button to create your first note!</p>
                </div>
            `;
            return;
        }

        this.notesContainer.innerHTML = this.notes.map(note => `
            <div class="note-card" data-note-id="${note.id}">
                <div class="note-header">
                    <div>
                        <h3 class="note-title">${this.escapeHtml(note.title)}</h3>
                        <div class="note-date">
                            <i class="fas fa-clock"></i>
                            Created: ${this.formatDate(note.createdAt)}
                            ${note.updatedAt !== note.createdAt ? `<br><i class="fas fa-edit"></i> Updated: ${this.formatDate(note.updatedAt)}` : ''}
                        </div>
                    </div>
                </div>
                <div class="note-content">${this.escapeHtml(note.content)}</div>
                <div class="note-actions">
                    <button class="action-btn edit" title="Edit Note" onclick="notesApp.openModal('${note.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" title="Delete Note" onclick="notesApp.deleteNote('${note.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
        
        if (diffInHours < 1) {
            return 'Just now';
        } else if (diffInHours < 24) {
            return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
        } else if (diffInHours < 48) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#48bb78' : '#4299e1'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 10px;
            font-weight: 500;
            animation: slideInRight 0.3s ease;
        `;
        
        // Add animation keyframes
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
        
        // Add slideOutRight animation
        if (!document.querySelector('#notification-styles').textContent.includes('slideOutRight')) {
            const style = document.querySelector('#notification-styles');
            style.textContent += `
                @keyframes slideOutRight {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
        }
    }

    // Search functionality
    searchNotes(query) {
        if (!query.trim()) {
            this.renderNotes();
            return;
        }
        
        const filteredNotes = this.notes.filter(note => 
            note.title.toLowerCase().includes(query.toLowerCase()) ||
            note.content.toLowerCase().includes(query.toLowerCase())
        );
        
        this.renderFilteredNotes(filteredNotes);
    }

    renderFilteredNotes(filteredNotes) {
        if (filteredNotes.length === 0) {
            this.notesContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>No notes found</h3>
                    <p>Try a different search term.</p>
                </div>
            `;
            return;
        }

        this.notesContainer.innerHTML = filteredNotes.map(note => `
            <div class="note-card" data-note-id="${note.id}">
                <div class="note-header">
                    <div>
                        <h3 class="note-title">${this.escapeHtml(note.title)}</h3>
                        <div class="note-date">
                            <i class="fas fa-clock"></i>
                            Created: ${this.formatDate(note.createdAt)}
                            ${note.updatedAt !== note.createdAt ? `<br><i class="fas fa-edit"></i> Updated: ${this.formatDate(note.updatedAt)}` : ''}
                        </div>
                    </div>
                </div>
                <div class="note-content">${this.escapeHtml(note.content)}</div>
                <div class="note-actions">
                    <button class="action-btn edit" title="Edit Note" onclick="notesApp.openModal('${note.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" title="Delete Note" onclick="notesApp.deleteNote('${note.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Theme management methods
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        this.updateThemeIcon();
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.currentTheme);
        this.applyTheme();
        
        // Show theme change notification
        const themeText = this.currentTheme === 'dark' ? 'Dark mode enabled' : 'Light mode enabled';
        this.showNotification(themeText, 'info');
    }

    updateThemeIcon() {
        const themeIcon = document.getElementById('themeIcon');
        if (themeIcon) {
            if (this.currentTheme === 'dark') {
                themeIcon.className = 'fas fa-sun';
            } else {
                themeIcon.className = 'fas fa-moon';
            }
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.notesApp = new NotesApp();
});

// Add search functionality to the header
document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.header');
    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-container';
    searchContainer.innerHTML = `
        <div class="search-box">
            <i class="fas fa-search"></i>
            <input type="text" id="searchInput" placeholder="Search notes...">
        </div>
    `;
    
    // Insert search box before the add note button
    header.insertBefore(searchContainer, header.lastElementChild);
    
    // Add search functionality
    const searchInput = document.getElementById('searchInput');
    let searchTimeout;
    
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            notesApp.searchNotes(e.target.value);
        }, 300);
    });
    
    // Add search box styles
    const searchStyles = document.createElement('style');
    searchStyles.textContent = `
        .search-container {
            flex: 1;
            max-width: 400px;
            margin: 0 20px;
        }
        
        .search-box {
            position: relative;
            width: 100%;
        }
        
        .search-box i {
            position: absolute;
            left: 12px;
            top: 50%;
            transform: translateY(-50%);
            color: var(--text-muted);
        }
        
        .search-box input {
            width: 100%;
            padding: 12px 12px 12px 40px;
            border: 2px solid var(--input-border);
            border-radius: 25px;
            font-size: 1rem;
            background: var(--bg-card);
            color: var(--text-primary);
            transition: all 0.2s ease;
        }
        
        .search-box input:focus {
            outline: none;
            border-color: var(--input-focus);
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        
        @media (max-width: 768px) {
            .search-container {
                order: 3;
                max-width: 100%;
                margin: 0;
            }
        }
    `;
    document.head.appendChild(searchStyles);
});
