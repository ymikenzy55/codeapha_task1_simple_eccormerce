// Custom Modal System
const Modal = {
    show: function(options) {
        const {
            title = 'Notification',
            message = '',
            type = 'info', // success, error, warning, info
            confirmText = 'OK',
            cancelText = 'Cancel',
            showCancel = false,
            onConfirm = null,
            onCancel = null
        } = options;

        // Remove existing modal if any
        const existingModal = document.getElementById('custom-modal');
        if (existingModal) {
            existingModal.remove();
        }

        // Create modal HTML
        const modal = document.createElement('div');
        modal.id = 'custom-modal';
        modal.className = 'custom-modal';
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        modal.innerHTML = `
            <div class="custom-modal-content">
                <div class="modal-header">
                    <div class="modal-icon ${type}">
                        ${icons[type]}
                    </div>
                    <h3>${title}</h3>
                </div>
                <div class="modal-body">
                    <p>${message}</p>
                </div>
                <div class="modal-footer">
                    ${showCancel ? `<button class="modal-btn modal-btn-secondary" id="modal-cancel">${cancelText}</button>` : ''}
                    <button class="modal-btn modal-btn-primary" id="modal-confirm">${confirmText}</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.style.display = 'block';

        // Event listeners
        const confirmBtn = document.getElementById('modal-confirm');
        const cancelBtn = document.getElementById('modal-cancel');

        confirmBtn.addEventListener('click', () => {
            modal.remove();
            if (onConfirm) onConfirm();
        });

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                modal.remove();
                if (onCancel) onCancel();
            });
        }

        // Close on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
                if (onCancel) onCancel();
            }
        });
    },

    success: function(message, onConfirm = null) {
        this.show({
            title: 'Success',
            message,
            type: 'success',
            onConfirm
        });
    },

    error: function(message, onConfirm = null) {
        this.show({
            title: 'Error',
            message,
            type: 'error',
            onConfirm
        });
    },

    warning: function(message, onConfirm = null) {
        this.show({
            title: 'Warning',
            message,
            type: 'warning',
            onConfirm
        });
    },

    info: function(message, onConfirm = null) {
        this.show({
            title: 'Information',
            message,
            type: 'info',
            onConfirm
        });
    },

    confirm: function(message, onConfirm, onCancel = null, confirmText = 'Yes', cancelText = 'No') {
        this.show({
            title: 'Confirm',
            message,
            type: 'warning',
            showCancel: true,
            confirmText,
            cancelText,
            onConfirm,
            onCancel
        });
    }
};

// Make Modal available globally
window.Modal = Modal;
