<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function validateName($name) {
    return preg_match('/^[a-zA-ZÀ-ÿ\s\-\']{2,50}$/', $name);
}

function sanitizeInput($input) {
    return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
}

function loadInscriptions() {
    $file = 'inscriptions.json';
    if (file_exists($file)) {
        $content = file_get_contents($file);
        return json_decode($content, true) ?: [];
    }
    return [];
}

function saveInscriptions($inscriptions) {
    $file = 'inscriptions.json';
    return file_put_contents($file, json_encode($inscriptions, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function sendResponse($success, $message = '', $errors = [], $data = null) {
    $response = [
        'success' => $success,
        'message' => $message,
        'errors' => $errors,
        'timestamp' => date('c')
    ];
    
    if ($data !== null) {
        $response['data'] = $data;
    }
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

if (!$input && $method !== 'GET') {
    $input = $_POST;
}

switch ($method) {
    case 'POST':
        $errors = [];
        
        $email = isset($input['email']) ? sanitizeInput($input['email']) : '';
        $prenom = isset($input['prenom']) ? sanitizeInput($input['prenom']) : '';
        $nom = isset($input['nom']) ? sanitizeInput($input['nom']) : '';
        
        if (empty($email)) {
            $errors['email'] = ['Le champ email est obligatoire'];
        } elseif (!validateEmail($email)) {
            $errors['email'] = ['Veuillez saisir une adresse email valide'];
        }
        
        if (empty($prenom)) {
            $errors['prenom'] = ['Le champ prénom est obligatoire'];
        } elseif (!validateName($prenom)) {
            $errors['prenom'] = ['Le prénom doit contenir entre 2 et 50 caractères (lettres uniquement)'];
        }
        
        if (empty($nom)) {
            $errors['nom'] = ['Le champ nom est obligatoire'];
        } elseif (!validateName($nom)) {
            $errors['nom'] = ['Le nom doit contenir entre 2 et 50 caractères (lettres uniquement)'];
        }
        
        if (!empty($errors)) {
            sendResponse(false, 'Erreurs de validation', $errors);
        }
        
        $inscriptions = loadInscriptions();
        
        foreach ($inscriptions as $inscription) {
            if (strtolower($inscription['email']) === strtolower($email)) {
                $errors['email'] = ['Cette adresse email est déjà inscrite à la newsletter'];
                sendResponse(false, 'Email déjà utilisé', $errors);
            }
        }
        
        $newInscription = [
            'email' => $email,
            'prenom' => $prenom,
            'nom' => $nom,
            'dateInscription' => date('c'),
            'id' => uniqid()
        ];
        
        $inscriptions[] = $newInscription;
        
        if (saveInscriptions($inscriptions)) {
            sendResponse(true, 'Inscription réussie ! Merci de vous être inscrit(e) à notre newsletter.', [], $newInscription);
        } else {
            sendResponse(false, 'Erreur lors de la sauvegarde', ['general' => ['Impossible de sauvegarder l\'inscription']]);
        }
        break;
        
    case 'PUT':
        $errors = [];
        
        $email = isset($input['email']) ? sanitizeInput($input['email']) : '';
        $prenom = isset($input['prenom']) ? sanitizeInput($input['prenom']) : '';
        $nom = isset($input['nom']) ? sanitizeInput($input['nom']) : '';
        $id = isset($input['id']) ? sanitizeInput($input['id']) : '';
        
        if (empty($email)) {
            $errors['email'] = ['Le champ email est obligatoire'];
        } elseif (!validateEmail($email)) {
            $errors['email'] = ['Veuillez saisir une adresse email valide'];
        }
        
        if (empty($prenom)) {
            $errors['prenom'] = ['Le champ prénom est obligatoire'];
        } elseif (!validateName($prenom)) {
            $errors['prenom'] = ['Le prénom doit contenir entre 2 et 50 caractères (lettres uniquement)'];
        }
        
        if (empty($nom)) {
            $errors['nom'] = ['Le champ nom est obligatoire'];
        } elseif (!validateName($nom)) {
            $errors['nom'] = ['Le nom doit contenir entre 2 et 50 caractères (lettres uniquement)'];
        }
        
        if (!empty($errors)) {
            sendResponse(false, 'Erreurs de validation', $errors);
        }
        
        $inscriptions = loadInscriptions();
        $found = false;
        
        for ($i = 0; $i < count($inscriptions); $i++) {
            if ($inscriptions[$i]['email'] === $email || (isset($inscriptions[$i]['id']) && $inscriptions[$i]['id'] === $id)) {
                $inscriptions[$i]['prenom'] = $prenom;
                $inscriptions[$i]['nom'] = $nom;
                $inscriptions[$i]['email'] = $email;
                $found = true;
                break;
            }
        }
        
        if (!$found) {
            sendResponse(false, 'Inscription non trouvée', ['general' => ['Impossible de trouver l\'inscription à modifier']]);
        }
        
        if (saveInscriptions($inscriptions)) {
            sendResponse(true, 'Inscription modifiée avec succès !', [], $inscriptions[$i]);
        } else {
            sendResponse(false, 'Erreur lors de la sauvegarde', ['general' => ['Impossible de sauvegarder les modifications']]);
        }
        break;
        
    case 'DELETE':
        $email = isset($input['email']) ? sanitizeInput($input['email']) : '';
        $id = isset($input['id']) ? sanitizeInput($input['id']) : '';
        
        if (empty($email) && empty($id)) {
            sendResponse(false, 'Email ou ID requis', ['general' => ['Email ou ID requis pour la suppression']]);
        }
        
        $inscriptions = loadInscriptions();
        $initialCount = count($inscriptions);
        
        $inscriptions = array_filter($inscriptions, function($inscription) use ($email, $id) {
            return !($inscription['email'] === $email || (isset($inscription['id']) && $inscription['id'] === $id));
        });
        
        $inscriptions = array_values($inscriptions);
        
        if (count($inscriptions) === $initialCount) {
            sendResponse(false, 'Inscription non trouvée', ['general' => ['Impossible de trouver l\'inscription à supprimer']]);
        }
        
        if (saveInscriptions($inscriptions)) {
            sendResponse(true, 'Désinscription effectuée avec succès !');
        } else {
            sendResponse(false, 'Erreur lors de la sauvegarde', ['general' => ['Impossible de sauvegarder les modifications']]);
        }
        break;
        
    case 'GET':
        $inscriptions = loadInscriptions();
        sendResponse(true, 'Liste des inscriptions', [], $inscriptions);
        break;
        
    default:
        sendResponse(false, 'Méthode non autorisée', ['general' => ['Méthode HTTP non supportée']]);
}
?>