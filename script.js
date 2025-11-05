const form = document.getElementById('newsletterForm');
const tbody = document.querySelector('#listeInscriptions tbody');
const searchInput = document.getElementById('search');
const clearBtn = document.getElementById('clearBtn');

let inscriptions = [];
let editIndex = -1;
let isSubmitting = false;

const validationRules = {
  nom: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-ZÀ-ÿ\s\-']+$/,
    message: 'Le nom doit contenir entre 2 et 50 caractères (lettres uniquement)'
  },
  prenom: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-ZÀ-ÿ\s\-']+$/,
    message: 'Le prénom doit contenir entre 2 et 50 caractères (lettres uniquement)'
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Veuillez saisir une adresse email valide'
  }
};

function load() {
  const raw = localStorage.getItem('inscriptions');
  inscriptions = raw ? JSON.parse(raw) : [];
  render();
}

function save() {
  localStorage.setItem('inscriptions', JSON.stringify(inscriptions));
}

function render(filter = ''){
  tbody.innerHTML = '';
  const q = filter.trim().toLowerCase();
  inscriptions.forEach((p, idx) => {
    if(q && !(p.nom.toLowerCase().includes(q) || p.prenom.toLowerCase().includes(q) || p.email.toLowerCase().includes(q))) return;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(p.email)}</td>
      <td>${escapeHtml(p.prenom)}</td>
      <td>${escapeHtml(p.nom)}</td>
      <td>${new Date(p.dateInscription).toLocaleDateString('fr-FR')}</td>
      <td>
        <button class="btn btn-outline-primary btn-sm me-1" data-action="edit" data-idx="${idx}" title="Modifier">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="btn btn-outline-danger btn-sm" data-action="delete" data-idx="${idx}" title="Supprimer">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHtml(s){
  const d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function showAlert(message, type = 'info') {
  const existingAlerts = document.querySelectorAll('.alert-custom');
  existingAlerts.forEach(alert => alert.remove());
  
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type} alert-dismissible fade show alert-custom`;
  alertDiv.style.position = 'fixed';
  alertDiv.style.top = '20px';
  alertDiv.style.right = '20px';
  alertDiv.style.zIndex = '9999';
  alertDiv.style.minWidth = '300px';
  
  alertDiv.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;
  
  document.body.appendChild(alertDiv);
  
  setTimeout(() => {
    if (alertDiv.parentNode) {
      alertDiv.remove();
    }
  }, 5000);
}

function validateField(fieldName, value) {
  const rules = validationRules[fieldName];
  const errors = [];

  if (rules.required && (!value || value.trim().length === 0)) {
    errors.push(`Le champ ${fieldName} est obligatoire`);
  }

  if (value && value.trim().length > 0) {
    if (rules.minLength && value.trim().length < rules.minLength) {
      errors.push(`${fieldName} doit contenir au moins ${rules.minLength} caractères`);
    }

    if (rules.maxLength && value.trim().length > rules.maxLength) {
      errors.push(`${fieldName} ne peut pas dépasser ${rules.maxLength} caractères`);
    }

    if (rules.pattern && !rules.pattern.test(value.trim())) {
      errors.push(rules.message || `Format invalide pour ${fieldName}`);
    }
  }

  return errors;
}

function validateForm(formData) {
  const errors = {};
  let isValid = true;

  Object.keys(validationRules).forEach(fieldName => {
    const value = formData.get(fieldName);
    const fieldErrors = validateField(fieldName, value);
    
    if (fieldErrors.length > 0) {
      errors[fieldName] = fieldErrors;
      isValid = false;
    }
  });

  const email = formData.get('email')?.trim();
  if (email && editIndex < 0 && inscriptions.some(p => p.email.toLowerCase() === email.toLowerCase())) {
    if (!errors.email) errors.email = [];
    errors.email.push('Cette adresse email est déjà inscrite à la newsletter');
    isValid = false;
  }

  return { isValid, errors };
}

function displayValidationErrors(errors) {
  document.querySelectorAll('.invalid-feedback').forEach(el => {
    el.style.display = 'none';
    el.textContent = '';
  });
  
  document.querySelectorAll('.form-control').forEach(el => {
    el.classList.remove('is-invalid', 'is-valid');
  });

  Object.keys(errors).forEach(fieldName => {
    const field = document.getElementById(fieldName);
    const feedback = field.parentNode.querySelector('.invalid-feedback');
    
    if (field && feedback) {
      field.classList.add('is-invalid');
      feedback.style.display = 'block';
      feedback.textContent = errors[fieldName][0];
    }
  });

  Object.keys(validationRules).forEach(fieldName => {
    if (!errors[fieldName]) {
      const field = document.getElementById(fieldName);
      if (field && field.value.trim()) {
        field.classList.add('is-valid');
      }
    }
  });
}

function simulateAjaxRequest(data, method = 'POST') {
  return new Promise(async (resolve, reject) => {
    showLoadingState(true);
    
    try {
      const response = await fetch('newsletter.php', {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });
      
      const result = await response.json();
      
      showLoadingState(false);
      
      if (result.success) {
        resolve(result);
      } else {
        reject(result);
      }
    } catch (error) {
      showLoadingState(false);
      reject({
        success: false,
        message: 'Erreur de connexion au serveur',
        errors: { general: ['Impossible de contacter le serveur'] }
      });
    }
  });
}

function showLoadingState(isLoading) {
  const submitBtn = form.querySelector('button[type="submit"]');
  const spinner = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>';
  
  if (isLoading) {
    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.dataset.originalText = originalText;
    submitBtn.innerHTML = spinner + 'Envoi en cours...';
    isSubmitting = true;
  } else {
    submitBtn.disabled = false;
    submitBtn.innerHTML = submitBtn.dataset.originalText || submitBtn.innerHTML.replace(spinner, '');
    isSubmitting = false;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  e.stopPropagation();
  
  if (isSubmitting) return;
  
  const formData = new FormData(form);
  const userData = {
    email: formData.get('email')?.trim(),
    prenom: formData.get('prenom')?.trim(),
    nom: formData.get('nom')?.trim(),
    dateInscription: editIndex >= 0 ? inscriptions[editIndex].dateInscription : new Date().toISOString()
  };
  
  const validation = validateForm(formData);
  
  if (!validation.isValid) {
    displayValidationErrors(validation.errors);
    form.classList.add('was-validated');
    
    const errorCount = Object.keys(validation.errors).length;
    showAlert(`Veuillez corriger ${errorCount} erreur(s) dans le formulaire`, 'danger');
    return;
  }
  
  displayValidationErrors({});
  
  try {
    const method = editIndex >= 0 ? 'PUT' : 'POST';
    const response = await simulateAjaxRequest(userData, method);
    
    if (response.success) {
      if (editIndex >= 0) {
        inscriptions[editIndex] = userData;
        editIndex = -1;
        showAlert('Inscription modifiée avec succès !', 'success');
      } else {
        inscriptions.push(userData);
        showAlert('Merci ! Vous êtes maintenant inscrit(e) à notre newsletter.', 'success');
      }
      
      save();
      render(searchInput.value);
      form.reset();
      form.classList.remove('was-validated');
    }
    
  } catch (error) {
    if (error.errors) {
      displayValidationErrors(error.errors);
      const errorCount = Object.keys(error.errors).length;
      showAlert(`${error.message || 'Erreurs de validation'}`, 'danger');
    } else {
      showAlert(`Erreur lors de l'envoi. Veuillez réessayer.`, 'danger');
    }
  }
});

Object.keys(validationRules).forEach(fieldName => {
  const field = document.getElementById(fieldName);
  if (field) {
    field.addEventListener('blur', (e) => {
      const value = e.target.value;
      const errors = validateField(fieldName, value);
      
      if (errors.length > 0) {
        displayValidationErrors({ [fieldName]: errors });
      } else if (value.trim()) {
        e.target.classList.remove('is-invalid');
        e.target.classList.add('is-valid');
        const feedback = e.target.parentNode.querySelector('.invalid-feedback');
        if (feedback) feedback.style.display = 'none';
      }
    });
    
    field.addEventListener('input', (e) => {
      if (e.target.classList.contains('is-invalid')) {
        e.target.classList.remove('is-invalid');
        const feedback = e.target.parentNode.querySelector('.invalid-feedback');
        if (feedback) feedback.style.display = 'none';
      }
    });
  }
});

clearBtn.addEventListener('click', () => {
  if (isSubmitting) {
    showAlert('Veuillez attendre la fin de l\'envoi en cours', 'warning');
    return;
  }
  
  if (confirm('Effacer tous les champs du formulaire ?')) {
    form.reset();
    form.classList.remove('was-validated');
    
    document.querySelectorAll('.form-control').forEach(el => {
      el.classList.remove('is-invalid', 'is-valid');
    });
    document.querySelectorAll('.invalid-feedback').forEach(el => {
      el.style.display = 'none';
    });
    
    editIndex = -1;
    showAlert('Formulaire réinitialisé', 'info');
  }
});

tbody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  
  const action = btn.dataset.action;
  const idx = Number(btn.dataset.idx);
  
  if (action === 'delete') {
    if (confirm('Désinscrire cette personne de la newsletter ?')) {
      try {
        showLoadingState(true);
        const response = await simulateAjaxRequest({ email: inscriptions[idx].email }, 'DELETE');
        
        if (response.success) {
          inscriptions.splice(idx, 1);
          save();
          render(searchInput.value);
          showAlert('Désinscription effectuée avec succès', 'success');
        }
      } catch (error) {
        showAlert(`Erreur lors de la désinscription: ${error.message || 'Erreur serveur'}`, 'danger');
      } finally {
        showLoadingState(false);
      }
    }
  }
  
  if (action === 'edit') {
    if (isSubmitting) {
      showAlert('Veuillez attendre la fin de l\'opération en cours', 'warning');
      return;
    }
    
    const p = inscriptions[idx];
    document.getElementById('email').value = p.email;
    document.getElementById('prenom').value = p.prenom;
    document.getElementById('nom').value = p.nom;
    editIndex = idx;
    
    form.classList.remove('was-validated');
    document.querySelectorAll('.form-control').forEach(el => {
      el.classList.remove('is-invalid', 'is-valid');
    });
    
    showAlert('Mode édition activé. Modifiez les informations et validez.', 'info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

let searchTimeout;
searchInput.addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    render(e.target.value);
  }, 300);
});

load();
