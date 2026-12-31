
/* ============================================================
   1. CONFIGURATION GÉNÉRALE ET ÉLÉMENTS HTML
   ============================================================ */

// Liste des tags disponibles dans l'application
const tagsDisponibles = [
    "def",
    "sous k",
    "bouré",
    "arraché",
    "sobre",
    "nuit blanche",
    "chuchoté",
    "serieux",
    "enjoyer",
    "étoile dans les yeux"
];

// Éléments principaux de l'interface
const addBtn = document.getElementById("addBtn");
const closeBtn = document.getElementById("closeBtn");
const panel = document.getElementById("panel");
const overlay = document.getElementById("overlay");
const form = document.getElementById("memoryForm");
const entries = document.getElementById("entries");

// Champs du formulaire d'ajout
const personInput = document.getElementById("person");
const phraseInput = document.getElementById("phrase");
const dateInput = document.getElementById("date");
const peopleList = document.getElementById("people");

// Éléments concernant les dossiers
const folders = document.getElementById("folders");
const folderContent = document.getElementById("folderContent");
const folderTitle = document.getElementById("folderTitle");
const folderEntries = document.getElementById("folderEntries");
const backBtn = document.getElementById("backBtn");

// Noms des dossiers particuliers
const nom_dosier_total = "Pétard Ingrid"
const nom_dosier_autre = "Autres"


/* ============================================================
   2. GESTION DU TRI DES SOUVENIRS
   ============================================================ */

// Bouton permettant de changer l'ordre chronologique
const sortBtn = document.getElementById("sortBtn");

// true = les souvenirs les plus récents apparaissent en premier
// false = les souvenirs les plus anciens apparaissent en premier
let newestFirst = false;

// Inverse l'ordre de tri au clic sur le bouton
sortBtn.addEventListener("click", () => {
    newestFirst = !newestFirst;

    sortBtn.textContent = newestFirst
        ? "⬆️"
        : "⬇️";

    // Actualise le dossier actuellement ouvert
    openFolder(folderTitle.textContent);
});


/* ============================================================
   3. STOCKAGE DES PERSONNES ET DES EMOJIS
   ============================================================ */

// Récupère les personnes enregistrées sur l'appareil
// Utilise une liste par défaut si aucune donnée n'existe
let personnes = JSON.parse(
    localStorage.getItem("personnes") ||
    '["Charlie","Esteban","Anaīs","Adrian","Lily","Stella"]'
);

// Récupère les emojis personnalisés des dossiers
let folderEmojis = JSON.parse(
    localStorage.getItem("folderEmojis") || "{}"
);

// Enregistre les emojis personnalisés dans le stockage local
function sauvegarderEmojis() {
    localStorage.setItem(
        "folderEmojis",
        JSON.stringify(folderEmojis)
    );
}


/* ============================================================
   4. MODE SUPPRESSION DES SOUVENIRS
   ============================================================ */

// Bouton permettant d'activer ou de désactiver la suppression
const deleteModeBtn = document.getElementById("deleteModeBtn");

// État actuel du mode suppression
let deleteMode = false;

// Active ou désactive le mode suppression au clic
deleteModeBtn.addEventListener("click", () => {
    deleteMode = !deleteMode;

    // Modifie l'apparence du bouton
    deleteModeBtn.classList.toggle("active", deleteMode);

    // Modifie le symbole du bouton selon son état
    deleteModeBtn.textContent = deleteMode
        ? "✕"
        : "🗑";

    // Active ou désactive les boutons de suppression des entrées
    folderEntries.classList.toggle("delete-mode", deleteMode);
});


/* ============================================================
   5. AFFICHAGE DES PERSONNES DANS LE FORMULAIRE
   ============================================================ */

// Conteneur des boutons de sélection des personnes
const personButtons = document.getElementById("personButtons");

// Génère les boutons correspondant aux personnes enregistrées
function afficherPersonnes() {
    personButtons.innerHTML = "";

    personnes.forEach(nom => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "person-btn";
        button.textContent = nom;

        // Sélectionne une personne au clic
        button.addEventListener("click", () => {
            personInput.value = nom;

            // Retire la sélection des autres boutons
            document.querySelectorAll(".person-btn")
                .forEach(btn => btn.classList.remove("selected"));

            // Met en évidence la personne sélectionnée
            button.classList.add("selected");
        });

        personButtons.appendChild(button);
    });
}

// Affichage initial des personnes
afficherPersonnes();


/* ============================================================
   6. GESTION DES PERSONNES DANS LES PARAMÈTRES
   ============================================================ */

// Éléments HTML de gestion des personnes
const newPersonInput = document.getElementById("newPersonInput");
const addPersonBtn = document.getElementById("addPersonBtn");
const managedPeople = document.getElementById("managedPeople");

// Enregistre la liste des personnes dans le stockage local
function sauvegarderPersonnes() {
    localStorage.setItem("personnes", JSON.stringify(personnes));
}

// Affiche la liste des personnes dans les paramètres
function afficherGestionPersonnes() {
    managedPeople.innerHTML = "";

    personnes.forEach(nom => {
        const ligne = document.createElement("div");
        ligne.className = "managed-person";

        // Affiche le nom de la personne
        const texte = document.createElement("span");
        texte.textContent = nom;

        // Champ permettant de personnaliser l'emoji du dossier
        const emojiInput = document.createElement("input");

        emojiInput.type = "text";
        emojiInput.value = folderEmojis[nom] || "📁";
        emojiInput.maxLength = 8;
        emojiInput.className = "folder-emoji-input";
        emojiInput.title = "Choisir l'emoji du dossier";

        // Enregistre le nouvel emoji après modification
        emojiInput.addEventListener("change", () => {
            folderEmojis[nom] = emojiInput.value.trim() || "📁";

            sauvegarderEmojis();
            displayMemories();
        });

        // Bouton permettant de supprimer une personne
        const supprimer = document.createElement("button");
        supprimer.textContent = "×";
        supprimer.title = "Retirer cette personne";

        supprimer.addEventListener("click", () => {
            if (!confirm("Retirer " + nom + " de la liste ?")) return;

            // Retire la personne de la liste
            personnes = personnes.filter(personne => personne !== nom);

            // Supprime son emoji personnalisé
            delete folderEmojis[nom];

            sauvegarderPersonnes();
            sauvegarderEmojis();
            actualiserPersonnes();
        });

        ligne.append(texte, emojiInput, supprimer);
        managedPeople.appendChild(ligne);
    });
}

// Actualise les différents affichages après une modification
function actualiserPersonnes() {
    afficherPersonnes();
    afficherGestionPersonnes();
    displayMemories();

    // Si un dossier était ouvert, revient à la liste des dossiers
    folderContent.classList.remove("active");
    folders.style.display = "flex";
}

// Ajoute une nouvelle personne
addPersonBtn.addEventListener("click", () => {
    const nom = newPersonInput.value.trim();

    // Empêche l'ajout d'un nom vide
    if (!nom) return;

    // Vérifie si la personne existe déjà
    const existe = personnes.some(
        personne => personne.toLowerCase() === nom.toLowerCase()
    );

    if (existe) {
        alert("Cette personne existe déjà !");
        return;
    }

    personnes.push(nom);

    sauvegarderPersonnes();
    newPersonInput.value = "";

    actualiserPersonnes();
});

// Permet d'ajouter une personne en appuyant sur Entrée
newPersonInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        addPersonBtn.click();
    }
});

// Affichage initial de la gestion des personnes
afficherGestionPersonnes();

// Si le nom est modifié manuellement,
// retire la sélection des boutons de personnes
personInput.addEventListener("input", () => {
    document.querySelectorAll(".person-btn")
        .forEach(btn => btn.classList.remove("selected"));
});


/* ============================================================
   7. GESTION DES SOUVENIRS
   ============================================================ */

// Récupère les souvenirs enregistrés localement
let memories = JSON.parse(
    localStorage.getItem("memories") || "[]"
);


/* ============================================================
   8. OUVERTURE ET FERMETURE DU PANNEAU D'AJOUT
   ============================================================ */

// Ouvre le panneau d'ajout et préremplit la date actuelle
function openPanel() {
    const now = new Date();

    // Ajuste la date selon le fuseau horaire local
    const localDate = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    // Préremplit le champ avec la date et l'heure actuelles
    dateInput.value = localDate.toISOString().slice(0, 16);

    panel.classList.add("active");
    overlay.classList.add("active");
}

// Ferme le panneau d'ajout
function closePanel() {
    panel.classList.remove("active");
    overlay.classList.remove("active");
}

// Événements d'ouverture et de fermeture du panneau
addBtn.addEventListener("click", openPanel);
closeBtn.addEventListener("click", closePanel);
overlay.addEventListener("click", closePanel);


/* ============================================================
   9. DÉTERMINATION DU DOSSIER D'UN SOUVENIR
   ============================================================ */

// Détermine à quel dossier appartient une phrase
function getFolderName(memory) {
    const person = memory.person.trim();

    // Vérifie si la personne figure dans la liste configurée
    const configured = personnes.some(
        name => name.toLowerCase() === person.toLowerCase()
    );

    return configured ? person : "Autres personnes";
}


/* ============================================================
   10. AFFICHAGE ET CRÉATION DES DOSSIERS
   ============================================================ */

// Affiche tous les dossiers et leur nombre de souvenirs
function displayMemories() {
    folders.innerHTML = "";

    // Dossier contenant tous les souvenirs
    createFolder(nom_dosier_total, memories.length);

    // Crée un dossier pour chaque personne configurée
    personnes.forEach(name => {
        const count = memories.filter(
            m => m.person.toLowerCase() === name.toLowerCase()
        ).length;

        createFolder(name, count);
    });

    // Compte les souvenirs des personnes non configurées
    const othersCount = memories.filter(
        m => !personnes.some(
            name => name.toLowerCase() === m.person.toLowerCase()
        )
    ).length;

    // Crée le dossier des autres personnes
    createFolder(nom_dosier_autre, othersCount);
}

// Crée un dossier avec son nom, son emoji et son nombre de phrases
function createFolder(name, count) {
    const folder = document.createElement("button");

    folder.className = "folder";

    let emoji;

    // Détermine l'emoji selon le type de dossier
    if (name === nom_dosier_total) {
        emoji = folderEmojis.total || "📁";
    } else if (name === nom_dosier_autre) {
        emoji = folderEmojis.other || "📁";
    } else {
        emoji = folderEmojis[name] || "📁";
    }

    // Crée la structure HTML du dossier
    folder.innerHTML = `
        <div class="folder-icon"></div>
        <h3></h3>
        <small></small>
    `;

    // Remplit les différents éléments du dossier
    folder.querySelector(".folder-icon").textContent = emoji;
    folder.querySelector("h3").textContent = name;
    folder.querySelector("small").textContent =
        count + " phrases";

    // Ouvre le dossier correspondant au clic
    folder.addEventListener("click", () => {
        openFolder(name);
    });

    folders.appendChild(folder);
}


/* ============================================================
   11. OUVERTURE ET AFFICHAGE DU CONTENU D'UN DOSSIER
   ============================================================ */

// Ouvre un dossier et affiche les souvenirs correspondants
function openFolder(name) {
    folders.style.display = "none";
    folderContent.classList.add("active");

    folderTitle.textContent = name;
    folderEntries.innerHTML = "";

    // Sélectionne les souvenirs appartenant au dossier
    // et correspondant aux critères de recherche
    const filteredMemories = memories
        .map((memory, index) => ({ memory, index }))
        .filter(({ memory }) => {
            const bonDossier =
                name === nom_dosier_total ||
                (name === nom_dosier_autre
                    ? getFolderName(memory) === "Autres personnes"
                    : memory.person.toLowerCase() === name.toLowerCase());

            return bonDossier && correspondRecherche(memory);
        });

    // Trie les souvenirs selon leur date
    filteredMemories.sort((a, b) => {
        if (!a.memory.date && !b.memory.date) return 0;
        if (!a.memory.date) return 1;
        if (!b.memory.date) return -1;

        const difference =
            new Date(b.memory.date) - new Date(a.memory.date);

        return newestFirst ? difference : -difference;
    });

    // Affiche chaque souvenir du dossier
    filteredMemories.forEach(({ memory, index }) => {

        const card = document.createElement("div");
        card.className = "entry";

        // Bouton de suppression du souvenir
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "entry-delete";
        deleteBtn.textContent = "×";
        deleteBtn.title = "Supprimer cette phrase";

        // Supprime le souvenir après confirmation
        deleteBtn.addEventListener("click", () => {
            if (!confirm("Veux-tu vraiment supprimer cette phrase ?")) {
                return;
            }

            memories.splice(index, 1);

            saveMemories();
            openFolder(name);
        });

        // Préparation de l'affichage de la date et de l'heure
        let formattedDate = "";

        if (memory.date) {
            const savedDate = new Date(memory.date);
            const details = [];

            // Affiche la date si cette option est activée
            if (showDate) {
                const date = savedDate.toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "2-digit"
                });

                details.push(date);
            }

            // Affiche l'heure si cette option est activée
            if (showTime) {
                const time = savedDate.toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit"
                }).replace(":", "h");

                details.push(time);
            }

            // Assemble les informations de date et d'heure
            if (details.length > 0) {
                formattedDate = " - " + details.join(" - ");
            }
        }

        // Création de la ligne contenant la phrase et la personne
        const line = document.createElement("p");

        line.textContent =
            `${memory.phrase} - ${memory.person}${formattedDate}`;

        // Affiche les tags si leur affichage est activé
        if (showTags && memory.tags && memory.tags.length > 0) {
            const tagsContainer = document.createElement("span");
            tagsContainer.className = "entry-tags";

            memory.tags.forEach(tag => {
                const tagElement = document.createElement("span");
                tagElement.className = "memory-tag";
                tagElement.textContent = tag;

                // Applique la couleur personnalisée du tag
                const couleurFond = tagColors[tag] || "#393047";
                tagElement.style.backgroundColor = couleurFond;
                tagElement.style.color = couleurTexteTag(couleurFond);

                tagsContainer.appendChild(tagElement);
            });

            line.append(" - ", tagsContainer);
        }

        // Ajoute la phrase et son bouton de suppression à la carte
        card.append(line, deleteBtn);

        folderEntries.appendChild(card);
    });
}


/* ============================================================
   12. RETOUR À LA LISTE DES DOSSIERS
   ============================================================ */

// Ferme le dossier ouvert et revient à la liste générale
backBtn.addEventListener("click", () => {
    folderContent.classList.remove("active");
    folders.style.display = "grid";

    // Désactive automatiquement le mode suppression
    deleteMode = false;
    deleteModeBtn.classList.remove("active");
    deleteModeBtn.textContent = "🗑";
});


/* ============================================================
   13. ENREGISTREMENT ET AJOUT DES SOUVENIRS
   ============================================================ */

// Enregistre les souvenirs dans le stockage local
// et déclenche leur synchronisation
function saveMemories() {
    localStorage.setItem("memories", JSON.stringify(memories));

    displayMemories();

    syncToGitHub();
}

// Affichage initial des dossiers
displayMemories();

// Gestion de l'ajout d'un nouveau souvenir
form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Récupère les informations saisies dans le formulaire
    const memory = {
        person: personInput.value.trim(),
        phrase: phraseInput.value.trim(),
        date: dateInput.value || "",
        tags: [...tagsSelectionnes]
    };

    // Vérifie que le nom et la phrase sont renseignés
    if (!memory.person || !memory.phrase) return;

    // Ajoute le souvenir à la liste
    memories.push(memory);

    saveMemories();

    // Réinitialise le formulaire et les tags sélectionnés
    form.reset();
    tagsSelectionnes = [];
    afficherTags();

    closePanel();
});

// Actualise l'affichage des dossiers
displayMemories();


/* ============================================================
   14. EXPORTATION DES SOUVENIRS AU FORMAT JSON
   ============================================================ */

// Permet de télécharger une sauvegarde des souvenirs
document.getElementById("exportBtn").addEventListener("click", () => {
    // Prépare les données à exporter
    const backup = {
        memories: memories,
        dateSauvegarde: new Date().toISOString()
    };

    // Transforme les données en texte JSON
    const json = JSON.stringify(backup, null, 2);
    const blob = new Blob([json], { type: "application/json" });

    // Crée un lien temporaire pour télécharger le fichier
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "sauvegarde-souvenirs.json";
    link.click();

    // Libère l'adresse temporaire
    URL.revokeObjectURL(url);
});


/* ============================================================
   15. IMPORTATION D'UNE SAUVEGARDE JSON
   ============================================================ */

// Récupère le fichier sélectionné pour l'importation
document.getElementById("importFile").addEventListener("change", (event) => {
    const file = event.target.files[0];

    // Arrête le traitement si aucun fichier n'est sélectionné
    if (!file) return;

    const reader = new FileReader();

    // Lit le contenu du fichier sélectionné
    reader.onload = () => {
        try {
            const backup = JSON.parse(reader.result);

            // Vérifie la structure et le contenu de la sauvegarde
            if (
                !backup ||
                !Array.isArray(backup.memories) ||
                !backup.memories.every(memory =>
                    memory &&
                    typeof memory.person === "string" &&
                    typeof memory.phrase === "string" &&
                    (typeof memory.date === "string" || memory.date === "")
                )
            ) {
                throw new Error("Format invalide");
            }

            // Demande confirmation avant de remplacer les souvenirs
            if (confirm("Importer cette sauvegarde ? Cela remplacera tes souvenirs actuels.")) {
                memories = backup.memories;
                saveMemories();
                alert("Sauvegarde importée avec succès !");
            }

        } catch (error) {
            // Signale une erreur de lecture ou de format
            alert("Impossible de lire ce fichier JSON.");
        }

        // Réinitialise le champ de sélection du fichier
        event.target.value = "";
    };

    reader.readAsText(file);
});


/* ============================================================
   16. SYNCHRONISATION DES SOUVENIRS AVEC LE SERVEUR
   ============================================================ */

// Adresse du serveur de synchronisation
const SYNC_URL = "https://petard-sync.kyjyoulmg.workers.dev/memories";

// Mot de passe utilisé pour autoriser la synchronisation
let syncPassword = "CAALES";

// Charge les souvenirs depuis le serveur
async function loadFromGitHub() {
    try {
        const response = await fetch(SYNC_URL, {
            cache: "no-store"
        });

        // Vérifie que la requête a réussi
        if (!response.ok) {
            throw new Error("Erreur de chargement");
        }

        const data = await response.json();

        // Vérifie que les données reçues contiennent une liste
        if (!Array.isArray(data.memories)) {
            throw new Error("Fichier JSON invalide");
        }

        // Remplace les souvenirs locaux par ceux du serveur
        memories = data.memories;

        localStorage.setItem("memories", JSON.stringify(memories));

        displayMemories();

        console.log("Souvenirs chargés depuis GitHub !");
    } catch (error) {
        // En cas d'échec, conserve les souvenirs locaux
        console.error("Chargement GitHub impossible :", error);
        console.log("Utilisation des souvenirs locaux.");
    }
}

// Envoie les souvenirs au serveur pour les sauvegarder
async function syncToGitHub() {
    try {
        const response = await fetch(SYNC_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + syncPassword
            },
            body: JSON.stringify({
                memories: memories
            })
        });

        const result = await response.json();

        // Vérifie si le serveur a accepté la sauvegarde
        if (!response.ok) {
            throw new Error(result.error || "Erreur de sauvegarde");
        }

        console.log("Sauvegarde GitHub réussie !");

    } catch (error) {
        // Affiche une erreur si la synchronisation échoue
        console.error("Erreur de synchronisation :", error);
        alert("La sauvegarde GitHub a échoué : " + error.message);
    }
}

// Lance le chargement des souvenirs au démarrage
loadFromGitHub();


/* ============================================================
   17. GESTION DU PANNEAU DES PARAMÈTRES
   ============================================================ */

// Éléments HTML du panneau des paramètres
const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const closeSettingsBtn = document.getElementById("closeSettingsBtn");

// Ouvre le panneau des paramètres
function openSettings() {
    settingsPanel.classList.add("active");
    overlay.classList.add("active");
}

// Ferme le panneau des paramètres
function closeSettings() {
    settingsPanel.classList.remove("active");
    overlay.classList.remove("active");
}

// Associe les fonctions aux boutons correspondants
settingsBtn.addEventListener("click", openSettings);
closeSettingsBtn.addEventListener("click", closeSettings);

// Ferme également les paramètres en cliquant sur le fond sombre
overlay.addEventListener("click", closeSettings);


/* ============================================================
   18. PERSONNALISATION DE L'EMOJI DU DOSSIER PRINCIPAL
   ============================================================ */

// Éléments permettant de modifier l'emoji du dossier principal
const totalFolderEmoji = document.getElementById("totalFolderEmoji");
const saveTotalEmojiBtn = document.getElementById("saveTotalEmojiBtn");

// Affiche l'emoji actuellement enregistré
totalFolderEmoji.value = folderEmojis.total || "📁";

// Enregistre le nouvel emoji du dossier principal
saveTotalEmojiBtn.addEventListener("click", () => {
    folderEmojis.total = totalFolderEmoji.value.trim() || "📁";

    sauvegarderEmojis();
    displayMemories();
});


/* ============================================================
   19. PERSONNALISATION DE L'EMOJI DU DOSSIER AUTRES
   ============================================================ */

// Éléments permettant de modifier l'emoji du dossier Autres
const otherFolderEmoji = document.getElementById("otherFolderEmoji");
const saveOtherEmojiBtn = document.getElementById("saveOtherEmojiBtn");

// Affiche l'emoji actuellement enregistré
otherFolderEmoji.value = folderEmojis.other || "📁";

// Enregistre le nouvel emoji du dossier Autres
saveOtherEmojiBtn.addEventListener("click", () => {
    folderEmojis.other = otherFolderEmoji.value.trim() || "📁";

    sauvegarderEmojis();
    displayMemories();
});


/* ============================================================
   20. AFFICHAGE DE LA DATE ET DE L'HEURE
   ============================================================ */

// Récupère les préférences d'affichage enregistrées
// Les options sont activées par défaut
let showDate = localStorage.getItem("showDate") !== "false";
let showTime = localStorage.getItem("showTime") !== "false";

// Boutons permettant de modifier ces préférences
const toggleDateBtn = document.getElementById("toggleDateBtn");
const toggleTimeBtn = document.getElementById("toggleTimeBtn");

// Actualise l'apparence des boutons selon leur état
function updateDateTimeButtons() {
    toggleDateBtn.classList.toggle("active", showDate);
    toggleTimeBtn.classList.toggle("active", showTime);
}

// Active ou désactive l'affichage de la date
toggleDateBtn.addEventListener("click", () => {
    showDate = !showDate;

    localStorage.setItem("showDate", showDate);

    updateDateTimeButtons();
    openFolder(folderTitle.textContent);
});

// Active ou désactive l'affichage de l'heure
toggleTimeBtn.addEventListener("click", () => {
    showTime = !showTime;

    localStorage.setItem("showTime", showTime);

    updateDateTimeButtons();
    openFolder(folderTitle.textContent);
});

// Applique les préférences dès le chargement
updateDateTimeButtons();


/* ============================================================
   21. SÉLECTION DES TAGS LORS DE L'AJOUT D'UN SOUVENIR
   ============================================================ */

// Conteneur des boutons de sélection des tags
const tagButtons = document.getElementById("tagButtons");

// Liste des tags actuellement sélectionnés
let tagsSelectionnes = [];

// Affiche les tags disponibles dans le formulaire
function afficherTags() {
    tagButtons.innerHTML = "";

    tagsDisponibles.forEach(tag => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "tag-btn";
        button.textContent = tag;

        // Ajoute ou retire le tag de la sélection au clic
        button.addEventListener("click", () => {
            if (tagsSelectionnes.includes(tag)) {
                tagsSelectionnes = tagsSelectionnes.filter(
                    t => t !== tag
                );
            } else {
                tagsSelectionnes.push(tag);
            }

            // Actualise l'apparence du bouton
            button.classList.toggle(
                "selected",
                tagsSelectionnes.includes(tag)
            );
        });

        tagButtons.appendChild(button);
    });
}

// Affichage initial des tags
afficherTags();


/* ============================================================
   22. AFFICHAGE OU MASQUAGE DES TAGS DANS LES DOSSIERS
   ============================================================ */

// Récupère la préférence d'affichage des tags
// Les tags sont visibles par défaut
let showTags = localStorage.getItem("showTags") !== "false";

// Bouton permettant de modifier cette préférence
const toggleTagsBtn = document.getElementById("toggleTagsBtn");

// Actualise l'apparence du bouton selon l'état des tags
function updateTagsButton() {
    toggleTagsBtn.classList.toggle("active", showTags);
}

// Active ou désactive l'affichage des tags
toggleTagsBtn.addEventListener("click", () => {
    showTags = !showTags;

    localStorage.setItem("showTags", showTags);

    updateTagsButton();
    openFolder(folderTitle.textContent);
});

// Applique l'état initial du bouton
updateTagsButton();


/* ============================================================
   23. PERSONNALISATION DES COULEURS DES TAGS
   ============================================================ */

// Récupère les couleurs personnalisées enregistrées
let tagColors = JSON.parse(
    localStorage.getItem("tagColors") || "{}"
);

// Conteneur des réglages de couleurs
const tagColorsSettings = document.getElementById("tagColorsSettings");

// Enregistre les couleurs personnalisées dans le stockage local
function sauvegarderTagColors() {
    localStorage.setItem("tagColors", JSON.stringify(tagColors));
}

// Affiche les réglages de couleurs pour chaque tag
function afficherReglagesCouleursTags() {
    tagColorsSettings.innerHTML = "";

    tagsDisponibles.forEach(tag => {
        const ligne = document.createElement("div");
        ligne.className = "tag-color-row";

        // Nom du tag
        const nom = document.createElement("span");
        nom.textContent = tag;

        // Sélecteur de couleur
        const couleur = document.createElement("input");
        couleur.type = "color";
        couleur.value = tagColors[tag] || "#393047";

        // Enregistre la nouvelle couleur lors de sa modification
        couleur.addEventListener("input", () => {
            tagColors[tag] = couleur.value;
            sauvegarderTagColors();
            actualiserCouleursTags();
        });

        ligne.append(nom, couleur);
        tagColorsSettings.appendChild(ligne);
    });
}

// Actualise les couleurs des tags déjà affichés
function actualiserCouleursTags() {
    document.querySelectorAll(".memory-tag").forEach(element => {
        const tag = element.textContent;
        element.style.backgroundColor = tagColors[tag] || "#393047";
    });
}

// Affichage initial des réglages de couleurs
afficherReglagesCouleursTags();


/* ============================================================
   24. ADAPTATION DE LA COULEUR DU TEXTE DES TAGS
   ============================================================ */

// Détermine si le texte doit être noir ou blanc
// selon la luminosité de la couleur de fond
function couleurTexteTag(couleurFond) {
    const hex = couleurFond.replace("#", "");

    // Récupère les composantes rouge, verte et bleue
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    // Calcule la luminosité de la couleur
    const luminosite = (r * 299 + g * 587 + b * 114) / 1000;

    // Choisit une couleur de texte suffisamment contrastée
    return luminosite >= 150 ? "#000000" : "#ffffff";
}


/* ============================================================
   25. CONFIGURATION DU SYSTÈME DE RECHERCHE
   ============================================================ */

// Conteneur et boutons des différents types de recherche
const searchButtonsContainer = document.getElementById("searchButtons");
const searchButtons = document.querySelectorAll(".search-type-btn");

// Panneaux de recherche
const searchPanel = document.getElementById("searchPanel");
const searchWords = document.getElementById("searchWords");
const searchTags = document.getElementById("searchTags");

// Panneaux de recherche par date et par heure
const searchDate = document.getElementById("searchDate");
const searchTime = document.getElementById("searchTime");

// Champs permettant de définir un intervalle de dates
const dateStart = document.getElementById("dateStart");
const dateEnd = document.getElementById("dateEnd");

// Champs permettant de définir un intervalle horaire
const timeStart = document.getElementById("timeStart");
const timeEnd = document.getElementById("timeEnd");

// Bouton de réinitialisation de la recherche
const resetSearch = document.getElementById("resetSearch");

// Type de recherche actuellement sélectionné
let activeSearchType = null;

// Tags sélectionnés pour filtrer les souvenirs
let selectedSearchTags = [];


/* ============================================================
   26. OUVERTURE ET FERMETURE DES CATÉGORIES DE RECHERCHE
   ============================================================ */

// Affiche ou masque une catégorie de recherche
function ouvrirRecherche(type) {
    // Ferme la catégorie si elle est déjà sélectionnée
    if (activeSearchType === type) {
        activeSearchType = null;
    } else {
        activeSearchType = type;
    }

    // Actualise les boutons selon la catégorie sélectionnée
    searchButtons.forEach(button => {
        const actif = button.dataset.type === activeSearchType;

        button.classList.toggle("active", actif);
        button.classList.toggle("hidden", activeSearchType !== null && !actif);

        // Place le bouton sélectionné tout à gauche
        if (actif) {
            searchButtonsContainer.prepend(button);
        }
    });

    // Affiche ou masque le panneau de recherche
    searchPanel.classList.toggle(
        "active",
        activeSearchType !== null
    );

    // Affiche uniquement le panneau correspondant au type choisi
    searchWords.style.display =
        activeSearchType === "words" ? "block" : "none";

    searchTags.classList.toggle(
        "active",
        activeSearchType === "tags"
    );

    searchDate.classList.toggle(
        "active",
        activeSearchType === "date"
    );

    searchTime.classList.toggle(
        "active",
        activeSearchType === "time"
    );
}

// Associe l'ouverture des catégories aux boutons
searchButtons.forEach(button => {
    button.addEventListener("click", () => {
        ouvrirRecherche(button.dataset.type);
    });
});


/* ============================================================
   27. RECHERCHE PAR TAGS
   ============================================================ */

// Affiche les tags disponibles dans le panneau de recherche
function afficherTagsRecherche() {
    searchTags.innerHTML = "";

    tagsDisponibles.forEach(tag => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "search-tag-btn";
        button.textContent = tag;

        // Indique visuellement les tags déjà sélectionnés
        button.classList.toggle(
            "selected",
            selectedSearchTags.includes(tag)
        );

        // Ajoute ou retire un tag des critères de recherche
        button.addEventListener("click", () => {
            if (selectedSearchTags.includes(tag)) {
                selectedSearchTags = selectedSearchTags.filter(
                    t => t !== tag
                );
            } else {
                selectedSearchTags.push(tag);
            }

            // Actualise les boutons et les résultats
            afficherTagsRecherche();
            openFolder(folderTitle.textContent);
        });

        searchTags.appendChild(button);
    });
}

// Affichage initial des tags dans la recherche
afficherTagsRecherche();


/* ============================================================
   28. FILTRAGE DES SOUVENIRS SELON LES CRITÈRES DE RECHERCHE
   ============================================================ */

// Vérifie si un souvenir correspond à tous les critères actifs
function correspondRecherche(memory) {

    // --------------------------------------------------------
    // Recherche par mots
    // --------------------------------------------------------

    const mots = searchWords.value.trim().toLowerCase();

    if (mots) {
        const contenu = memory.phrase.toLowerCase();

        // Écarte les souvenirs qui ne contiennent pas les mots
        if (!contenu.includes(mots)) {
            return false;
        }
    }

    // --------------------------------------------------------
    // Recherche par tags
    // --------------------------------------------------------

    if (selectedSearchTags.length > 0) {
        const tags = memory.tags || [];

        // Vérifie si au moins un tag sélectionné correspond
        const correspond = selectedSearchTags.some(tag =>
            tags.includes(tag)
        );

        if (!correspond) {
            return false;
        }
    }

    // --------------------------------------------------------
    // Recherche par date
    // --------------------------------------------------------

    if (dateStart.value || dateEnd.value) {
        // Écarte les souvenirs sans date
        if (!memory.date) return false;

        const dateMemoire = memory.date.slice(0, 10);

        // Si les deux dates sont renseignées, vérifie l'intervalle
        if (dateStart.value && dateEnd.value) {
            if (
                dateMemoire < dateStart.value ||
                dateMemoire > dateEnd.value
            ) {
                return false;
            }
        } else {
            // Si une seule date est renseignée,
            // recherche uniquement cette date
            const dateRecherche = dateStart.value || dateEnd.value;

            if (dateMemoire !== dateRecherche) {
                return false;
            }
        }
    }

    // --------------------------------------------------------
    // Recherche par heure entière
    // --------------------------------------------------------

    if (timeStart.value || timeEnd.value) {
        // Écarte les souvenirs sans date ni heure
        if (!memory.date) return false;

        const heureMemoire = Number(memory.date.slice(11, 13));

        // Convertit les heures de début et de fin en nombres
        const debut = timeStart.value
            ? Number(timeStart.value.slice(0, 2))
            : null;

        const fin = timeEnd.value
            ? Number(timeEnd.value.slice(0, 2))
            : null;

        // Vérifie si l'heure appartient à l'intervalle demandé
        if (debut !== null && fin !== null) {
            if (heureMemoire < debut || heureMemoire > fin) {
                return false;
            }
        } else {
            // Si une seule limite est renseignée,
            // recherche uniquement cette heure
            const heureRecherche = debut !== null ? debut : fin;

            if (heureMemoire !== heureRecherche) {
                return false;
            }
        }
    }

    // Le souvenir correspond à tous les critères
    return true;
}


/* ============================================================
   29. ACTUALISATION AUTOMATIQUE DES RÉSULTATS
   ============================================================ */

// Actualise les résultats lorsque les mots recherchés changent
searchWords.addEventListener("input", () => {
    openFolder(folderTitle.textContent);
});

// Actualise les résultats lorsque la date de début change
dateStart.addEventListener("change", () => {
    openFolder(folderTitle.textContent);
});

// Actualise les résultats lorsque la date de fin change
dateEnd.addEventListener("change", () => {
    openFolder(folderTitle.textContent);
});

// Actualise les résultats lorsque l'heure de début change
timeStart.addEventListener("change", () => {
    openFolder(folderTitle.textContent);
});

// Actualise les résultats lorsque l'heure de fin change
timeEnd.addEventListener("change", () => {
    openFolder(folderTitle.textContent);
});


/* ============================================================
   30. RÉINITIALISATION DU SYSTÈME DE RECHERCHE
   ============================================================ */

// Efface tous les critères de recherche
resetSearch.addEventListener("click", () => {
    // Réinitialise la recherche par mots
    searchWords.value = "";

    // Réinitialise les dates
    dateStart.value = "";
    dateEnd.value = "";

    // Réinitialise les heures
    timeStart.value = "";
    timeEnd.value = "";

    // Retire tous les tags sélectionnés
    selectedSearchTags = [];

    // Actualise les boutons de tags
    afficherTagsRecherche();

    // Affiche à nouveau les souvenirs sans ces filtres
    openFolder(folderTitle.textContent);
});
