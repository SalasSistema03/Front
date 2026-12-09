import Swal from 'sweetalert2';

export const alertas = {
    // Configuración base para evitar repetir código
    baseOptions: {
        toast: true,
        position: 'bottom-end', // <--- Esto las ubica abajo a la derecha
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: '#fff',
    },

    success(title, text = '') {
        Swal.fire({
            ...this.baseOptions,
            icon: 'success',
            title: title,
            text: text,
            color: '#00af9af5',
            iconColor: '#0055b9'
        });
    },

    error(title, text = '') {
        Swal.fire({
            ...this.baseOptions,
            icon: 'error',
            title: title,
            text: text,
            color: '#ff0000',
            iconColor: '#0055b9'
        });
    },

    warning(title, text = '') {
        Swal.fire({
            ...this.baseOptions,
            icon: 'warning',
            title: title,
            text: text,
            color: '#856404',
            iconColor: '#f0ad4e'
        });
    },

 async confirmar(title = '¿Estás seguro?', text = 'Esta acción no se puede deshacer', confirmText = 'Sí, continuar') {
        return Swal.fire({
            title: title,
            text: text,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#0055b9',
            cancelButtonColor: '#ff0000',
            confirmButtonText: confirmText,
            cancelButtonText: 'Cancelar',
            reverseButtons: true 
        });
    },

    // NUEVO MÉTODO PARA ESTE CASO (Permite elegir entre dos variantes o cancelar)
    async preguntarTipoPdf(title = '¿Cómo desea generar el comprobante?', text = 'Seleccione el formato del PDF') {
        return Swal.fire({
            title: title,
            text: text,
            icon: 'question',
            showCancelButton: true,
            showDenyButton: true,
            confirmButtonColor: '#0055b9',
            denyButtonColor: '#6c757d',
            cancelButtonColor: '#ff0000',
            confirmButtonText: 'Detallado',
            denyButtonText: 'Simple (Solo Total)',
            cancelButtonText: 'Cancelar',
            reverseButtons: true
        });
    }

    
};