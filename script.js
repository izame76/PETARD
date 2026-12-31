const tagsDisponibles = [
    "def",
    "sous k",
    "bouré",
    "sobre",
    "nuit blanche",
    "chuchoté",
    "serieux",
    "enjoyer",
    "étoile dans les yeux"
];

const addBtn = document.getElementById("addBtn");
const closeBtn = document.getElementById("closeBtn");
const panel = document.getElementById("panel");
const overlay = document.getElementById("overlay");
const form = document.getElementById("memoryForm");
const entries = document.getElementById("entries");

const personInput = document.getElementById("person");
const phraseInput = document.getElementById("phrase");
const dateInput = document.getElementById("date");
const peopleList = document.getElementById("people");

const folders = document.getElementById("folders");
const folderContent = document.getElementById("folderContent");
const folderTitle = document.getElementById("folderTitle");
const folderEntries = document.getElementById("folderEntries");
const backBtn = document.getElementById("backBtn");
const nom_dosier_total = "Pétard Ingrid"
const nom_dosier_autre = "Autres"

const sortBtn = document.getElementById("sortBtn");

// true = plus récent en haut
// false = plus ancien en haut
let newestFirst = false;

sortBtn.addEventListener("click", () => {
    newestFirst = !newestFirst;

    sortBtn.textContent = newestFirst
        ? "⬆️"
        : "⬇️";

    openFolder(folderTitle.textContent);
});

// Liste des personnes enregistrée sur l'appareil
let personnes = JSON.parse(
    localStorage.getItem("personnes") ||
    '["Charlie","Esteban","Anaīs","Adrian","Lily","Stella"]'
);

// Emojis personnalisés des dossiers
let folderEmojis = JSON.parse(
    localStorage.getItem("folderEmojis") || "{}"
);

function sauvegarderEmojis() {
    localStorage.setItem(
        "folderEmojis",
        JSON.stringify(folderEmojis)
    );
}

const deleteModeBtn = document.getElementById("deleteModeBtn");

let deleteMode = false;

// Activer / désactiver la suppression
deleteModeBtn.addEventListener("click", () => {
    deleteMode = !deleteMode;

    deleteModeBtn.classList.toggle("active", deleteMode);

    deleteModeBtn.textContent = deleteMode
        ? "✕"
        : "🗑";

    folderEntries.classList.toggle("delete-mode", deleteMode);
});

// Création des boutons
const personButtons = document.getElementById("personButtons");

function afficherPersonnes() {
    personButtons.innerHTML = "";

    personnes.forEach(nom => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "person-btn";
        button.textContent = nom;

        button.addEventListener("click", () => {
            personInput.value = nom;

            document.querySelectorAll(".person-btn")
                .forEach(btn => btn.classList.remove("selected"));

            button.classList.add("selected");
        });

        personButtons.appendChild(button);
    });
}

afficherPersonnes();

// GESTION DES PERSONNES

const newPersonInput = document.getElementById("newPersonInput");
const addPersonBtn = document.getElementById("addPersonBtn");
const managedPeople = document.getElementById("managedPeople");

function sauvegarderPersonnes() {
    localStorage.setItem("personnes", JSON.stringify(personnes));
}

function afficherGestionPersonnes() {
    managedPeople.innerHTML = "";

    personnes.forEach(nom => {
        const ligne = document.createElement("div");
        ligne.className = "managed-person";

        const texte = document.createElement("span");
        texte.textContent = nom;

        // Champ pour choisir l'emoji
        const emojiInput = document.createElement("input");

        emojiInput.type = "text";
        emojiInput.value = folderEmojis[nom] || "📁";
        emojiInput.maxLength = 8;
        emojiInput.className = "folder-emoji-input";
        emojiInput.title = "Choisir l'emoji du dossier";

        emojiInput.addEventListener("change", () => {
            folderEmojis[nom] = emojiInput.value.trim() || "📁";

            sauvegarderEmojis();
            displayMemories();
        });

        // Bouton supprimer
        const supprimer = document.createElement("button");
        supprimer.textContent = "×";
        supprimer.title = "Retirer cette personne";

        supprimer.addEventListener("click", () => {
            if (!confirm("Retirer " + nom + " de la liste ?")) return;

            personnes = personnes.filter(personne => personne !== nom);

            delete folderEmojis[nom];

            sauvegarderPersonnes();
            sauvegarderEmojis();
            actualiserPersonnes();
        });

        ligne.append(texte, emojiInput, supprimer);
        managedPeople.appendChild(ligne);
    });
}

function actualiserPersonnes() {
    afficherPersonnes();
    afficherGestionPersonnes();
    displayMemories();

    // Si un dossier était ouvert, revenir à la liste
    folderContent.classList.remove("active");
    folders.style.display = "flex";
}

addPersonBtn.addEventListener("click", () => {
    const nom = newPersonInput.value.trim();

    if (!nom) return;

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

newPersonInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        addPersonBtn.click();
    }
});

// Affichage initial

afficherGestionPersonnes();

// Si on écrit un autre nom, retirer la sélection du bouton
personInput.addEventListener("input", () => {
    document.querySelectorAll(".person-btn")
        .forEach(btn => btn.classList.remove("selected"));
});

let memories = JSON.parse(
    localStorage.getItem("memories") || "[]"
);

function openPanel() {
    const now = new Date();

    // Ajustement du fuseau horaire local
    const localDate = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    // Préremplir avec la date et l'heure actuelles
    dateInput.value = localDate.toISOString().slice(0, 16);

    panel.classList.add("active");
    overlay.classList.add("active");
}

function closePanel() {
    panel.classList.remove("active");
    overlay.classList.remove("active");
}

addBtn.addEventListener("click", openPanel);
closeBtn.addEventListener("click", closePanel);
overlay.addEventListener("click", closePanel);

// Déterminer le dossier d'une phrase
function getFolderName(memory) {
    const person = memory.person.trim();

    const configured = personnes.some(
        name => name.toLowerCase() === person.toLowerCase()
    );

    return configured ? person : "Autres personnes";
}

// Afficher les dossiers
function displayMemories() {
    folders.innerHTML = "";

    // Dossier contenant toutes les phrases
    createFolder(nom_dosier_total, memories.length);

    // Dossiers des personnes configurées
    personnes.forEach(name => {
        const count = memories.filter(
            m => m.person.toLowerCase() === name.toLowerCase()
        ).length;

        createFolder(name, count);
    });

    // Dossier des autres personnes
    const othersCount = memories.filter(
        m => !personnes.some(
            name => name.toLowerCase() === m.person.toLowerCase()
        )
    ).length;

    createFolder(nom_dosier_autre, othersCount);
}

// Créer un dossier
function createFolder(name, count) {
    const folder = document.createElement("button");

    folder.className = "folder";

    let emoji;

    if (name === nom_dosier_total) {
        emoji = folderEmojis.total || "📁";
    } else if (name === nom_dosier_autre) {
        emoji = folderEmojis.other || "📁";
    } else {
        emoji = folderEmojis[name] || "📁";
    }

    folder.innerHTML = `
        <div class="folder-icon"></div>
        <h3></h3>
        <small></small>
    `;

    folder.querySelector(".folder-icon").textContent = emoji;
    folder.querySelector("h3").textContent = name;
    folder.querySelector("small").textContent =
        count + " phrases";

    folder.addEventListener("click", () => {
        openFolder(name);
    });

    folders.appendChild(folder);
}


// Ouvrir un dossier
function openFolder(name) {
    folders.style.display = "none";
    folderContent.classList.add("active");

    folderTitle.textContent = name;
    folderEntries.innerHTML = "";

    // Filtrer les phrases du dossier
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

    // Trier du plus récent au plus ancien
    filteredMemories.sort((a, b) => {
        if (!a.memory.date && !b.memory.date) return 0;
        if (!a.memory.date) return 1;
        if (!b.memory.date) return -1;

        const difference =
            new Date(b.memory.date) - new Date(a.memory.date);

        return newestFirst ? difference : -difference;
    });
    // Afficher les phrases
    filteredMemories.forEach(({ memory, index }) => {

        const card = document.createElement("div");
        card.className = "entry";

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "entry-delete";
        deleteBtn.textContent = "×";
        deleteBtn.title = "Supprimer cette phrase";

        deleteBtn.addEventListener("click", () => {
            if (!confirm("Veux-tu vraiment supprimer cette phrase ?")) {
                return;
            }

            memories.splice(index, 1);

            saveMemories();
            openFolder(name);
        });

        let formattedDate = "";

        if (memory.date) {
            const savedDate = new Date(memory.date);
            const details = [];

            if (showDate) {
                const date = savedDate.toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "2-digit"
                });

                details.push(date);
            }

            if (showTime) {
                const time = savedDate.toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit"
                }).replace(":", "h");

                details.push(time);
            }

            if (details.length > 0) {
                formattedDate = " - " + details.join(" - ");
            }
        }

        const line = document.createElement("p");

        line.textContent =
            `${memory.phrase} - ${memory.person}${formattedDate}`;

        if (showTags && memory.tags && memory.tags.length > 0) {
            const tagsContainer = document.createElement("span");
            tagsContainer.className = "entry-tags";

            memory.tags.forEach(tag => {
                const tagElement = document.createElement("span");
                tagElement.className = "memory-tag";
                tagElement.textContent = tag;

                const couleurFond = tagColors[tag] || "#393047";
                tagElement.style.backgroundColor = couleurFond;
                tagElement.style.color = couleurTexteTag(couleurFond);

                tagsContainer.appendChild(tagElement);
            });

            line.append(" - ", tagsContainer);
        }

        card.append(line, deleteBtn);
        
        folderEntries.appendChild(card);
    });
}


// Retour aux dossiers
backBtn.addEventListener("click", () => {
    folderContent.classList.remove("active");
    folders.style.display = "grid";

    deleteMode = false;
    deleteModeBtn.classList.remove("active");
    deleteModeBtn.textContent = "🗑";
});

// Sauvegarder
function saveMemories() {
    localStorage.setItem("memories", JSON.stringify(memories));

    displayMemories();

    syncToGitHub();
}

displayMemories();

// Ajouter un souvenir
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const memory = {
        person: personInput.value.trim(),
        phrase: phraseInput.value.trim(),
        date: dateInput.value || "",
        tags: [...tagsSelectionnes]
    };

    if (!memory.person || !memory.phrase) return;

    memories.push(memory);

    saveMemories();

    form.reset();
    tagsSelectionnes = [];
    afficherTags();
    closePanel();
});

displayMemories();

// EXPORTER LES SOUVENIRS EN JSON
document.getElementById("exportBtn").addEventListener("click", () => {
    const backup = {
        memories: memories,
        dateSauvegarde: new Date().toISOString()
    };

    const json = JSON.stringify(backup, null, 2);
    const blob = new Blob([json], { type: "application/json" });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "sauvegarde-souvenirs.json";
    link.click();

    URL.revokeObjectURL(url);
});


// IMPORTER UNE SAUVEGARDE JSON
document.getElementById("importFile").addEventListener("change", (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const backup = JSON.parse(reader.result);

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

            if (confirm("Importer cette sauvegarde ? Cela remplacera tes souvenirs actuels.")) {
                memories = backup.memories;
                saveMemories();
                alert("Sauvegarde importée avec succès !");
            }

        } catch (error) {
            alert("Impossible de lire ce fichier JSON.");
        }

        event.target.value = "";
    };

    reader.readAsText(file);
});


const SYNC_URL = "https://petard-sync.kyjyoulmg.workers.dev/memories";

let syncPassword = "";

// Charger les souvenirs depuis GitHub
async function loadFromGitHub() {
    try {
        const response = await fetch(SYNC_URL, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Erreur de chargement");
        }

        const data = await response.json();

        if (!Array.isArray(data.memories)) {
            throw new Error("Fichier JSON invalide");
        }

        memories = data.memories;

        localStorage.setItem("memories", JSON.stringify(memories));

        displayMemories();

        console.log("Souvenirs chargés depuis GitHub !");
    } catch (error) {
        console.error("Chargement GitHub impossible :", error);
        console.log("Utilisation des souvenirs locaux.");
    }
}

// Sauvegarder les souvenirs sur GitHub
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

        if (!response.ok) {
            throw new Error(result.error || "Erreur de sauvegarde");
        }

        console.log("Sauvegarde GitHub réussie !");

    } catch (error) {
        console.error("Erreur de synchronisation :", error);
        alert("La sauvegarde GitHub a échoué : " + error.message);
    }
}

// Chargement au démarrage
loadFromGitHub();

// Panneau paramètres
const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const closeSettingsBtn = document.getElementById("closeSettingsBtn");

function openSettings() {
    settingsPanel.classList.add("active");
    overlay.classList.add("active");
}

function closeSettings() {
    settingsPanel.classList.remove("active");
    overlay.classList.remove("active");
}

settingsBtn.addEventListener("click", openSettings);
closeSettingsBtn.addEventListener("click", closeSettings);

// Fermer en cliquant sur le fond noir
overlay.addEventListener("click", closeSettings);
const totalFolderEmoji = document.getElementById("totalFolderEmoji");
const saveTotalEmojiBtn = document.getElementById("saveTotalEmojiBtn");

totalFolderEmoji.value = folderEmojis.total || "📁";

saveTotalEmojiBtn.addEventListener("click", () => {
    folderEmojis.total = totalFolderEmoji.value.trim() || "📁";

    sauvegarderEmojis();
    displayMemories();
});

const otherFolderEmoji = document.getElementById("otherFolderEmoji");
const saveOtherEmojiBtn = document.getElementById("saveOtherEmojiBtn");

otherFolderEmoji.value = folderEmojis.other || "📁";

saveOtherEmojiBtn.addEventListener("click", () => {
    folderEmojis.other = otherFolderEmoji.value.trim() || "📁";

    sauvegarderEmojis();
    displayMemories();
});

// AFFICHAGE DATE ET HEURE

let showDate = localStorage.getItem("showDate") !== "false";
let showTime = localStorage.getItem("showTime") !== "false";

const toggleDateBtn = document.getElementById("toggleDateBtn");
const toggleTimeBtn = document.getElementById("toggleTimeBtn");

function updateDateTimeButtons() {
    toggleDateBtn.classList.toggle("active", showDate);
    toggleTimeBtn.classList.toggle("active", showTime);
}

toggleDateBtn.addEventListener("click", () => {
    showDate = !showDate;

    localStorage.setItem("showDate", showDate);

    updateDateTimeButtons();
    openFolder(folderTitle.textContent);
});

toggleTimeBtn.addEventListener("click", () => {
    showTime = !showTime;

    localStorage.setItem("showTime", showTime);

    updateDateTimeButtons();
    openFolder(folderTitle.textContent);
});

updateDateTimeButtons();

// TAGS DISPONIBLES
const tagButtons = document.getElementById("tagButtons");

let tagsSelectionnes = [];

function afficherTags() {
    tagButtons.innerHTML = "";

    tagsDisponibles.forEach(tag => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "tag-btn";
        button.textContent = tag;

        button.addEventListener("click", () => {
            if (tagsSelectionnes.includes(tag)) {
                tagsSelectionnes = tagsSelectionnes.filter(
                    t => t !== tag
                );
            } else {
                tagsSelectionnes.push(tag);
            }

            button.classList.toggle(
                "selected",
                tagsSelectionnes.includes(tag)
            );
        });

        tagButtons.appendChild(button);
    });
}

afficherTags();

// AFFICHAGE DES TAGS

let showTags = localStorage.getItem("showTags") !== "false";

const toggleTagsBtn = document.getElementById("toggleTagsBtn");

function updateTagsButton() {
    toggleTagsBtn.classList.toggle("active", showTags);
}

toggleTagsBtn.addEventListener("click", () => {
    showTags = !showTags;

    localStorage.setItem("showTags", showTags);

    updateTagsButton();
    openFolder(folderTitle.textContent);
});

updateTagsButton();

// Couleurs individuelles des tags
let tagColors = JSON.parse(
    localStorage.getItem("tagColors") || "{}"
);

const tagColorsSettings = document.getElementById("tagColorsSettings");

function sauvegarderTagColors() {
    localStorage.setItem("tagColors", JSON.stringify(tagColors));
}

function afficherReglagesCouleursTags() {
    tagColorsSettings.innerHTML = "";

    tagsDisponibles.forEach(tag => {
        const ligne = document.createElement("div");
        ligne.className = "tag-color-row";

        const nom = document.createElement("span");
        nom.textContent = tag;

        const couleur = document.createElement("input");
        couleur.type = "color";
        couleur.value = tagColors[tag] || "#393047";

        couleur.addEventListener("input", () => {
            tagColors[tag] = couleur.value;
            sauvegarderTagColors();
            actualiserCouleursTags();
        });

        ligne.append(nom, couleur);
        tagColorsSettings.appendChild(ligne);
    });
}

function actualiserCouleursTags() {
    document.querySelectorAll(".memory-tag").forEach(element => {
        const tag = element.textContent;
        element.style.backgroundColor = tagColors[tag] || "#393047";
    });
}

afficherReglagesCouleursTags();

function couleurTexteTag(couleurFond) {
    const hex = couleurFond.replace("#", "");

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    // Luminosité de la couleur
    const luminosite = (r * 299 + g * 587 + b * 114) / 1000;

    return luminosite >= 150 ? "#000000" : "#ffffff";
}

// SYSTEME DE RECHERCHE

const searchButtonsContainer = document.getElementById("searchButtons");
const searchButtons = document.querySelectorAll(".search-type-btn");

const searchPanel = document.getElementById("searchPanel");
const searchWords = document.getElementById("searchWords");
const searchTags = document.getElementById("searchTags");

const searchDate = document.getElementById("searchDate");
const searchTime = document.getElementById("searchTime");

const dateStart = document.getElementById("dateStart");
const dateEnd = document.getElementById("dateEnd");

const timeStart = document.getElementById("timeStart");
const timeEnd = document.getElementById("timeEnd");

const resetSearch = document.getElementById("resetSearch");

let activeSearchType = null;
let selectedSearchTags = [];

// Ouvrir ou fermer une catégorie
function ouvrirRecherche(type) {
    if (activeSearchType === type) {
        activeSearchType = null;
    } else {
        activeSearchType = type;
    }

    searchButtons.forEach(button => {
        const actif = button.dataset.type === activeSearchType;

        button.classList.toggle("active", actif);
        button.classList.toggle("hidden", activeSearchType !== null && !actif);

        // Le bouton sélectionné passe tout à gauche
        if (actif) {
            searchButtonsContainer.prepend(button);
        }
    });

    searchPanel.classList.toggle(
        "active",
        activeSearchType !== null
    );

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

searchButtons.forEach(button => {
    button.addEventListener("click", () => {
        ouvrirRecherche(button.dataset.type);
    });
});


// Afficher tous les tags dans la recherche
function afficherTagsRecherche() {
    searchTags.innerHTML = "";

    tagsDisponibles.forEach(tag => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "search-tag-btn";
        button.textContent = tag;

        button.classList.toggle(
            "selected",
            selectedSearchTags.includes(tag)
        );

        button.addEventListener("click", () => {
            if (selectedSearchTags.includes(tag)) {
                selectedSearchTags = selectedSearchTags.filter(
                    t => t !== tag
                );
            } else {
                selectedSearchTags.push(tag);
            }

            afficherTagsRecherche();
            openFolder(folderTitle.textContent);
        });

        searchTags.appendChild(button);
    });
}

afficherTagsRecherche();


// Vérifier si un souvenir correspond à la recherche
function correspondRecherche(memory) {

    // Recherche par mots
    const mots = searchWords.value.trim().toLowerCase();

    if (mots) {
        const contenu = memory.phrase.toLowerCase();

        if (!contenu.includes(mots)) {
            return false;
        }
    }

    // Recherche par tags
    if (selectedSearchTags.length > 0) {
        const tags = memory.tags || [];

        const correspond = selectedSearchTags.some(tag =>
            tags.includes(tag)
        );

        if (!correspond) {
            return false;
        }
    }

    // Recherche par date
    if (dateStart.value || dateEnd.value) {
        if (!memory.date) return false;

        const dateMemoire = memory.date.slice(0, 10);

        if (dateStart.value && dateEnd.value) {
            if (
                dateMemoire < dateStart.value ||
                dateMemoire > dateEnd.value
            ) {
                return false;
            }
        } else {
            const dateRecherche = dateStart.value || dateEnd.value;

            if (dateMemoire !== dateRecherche) {
                return false;
            }
        }
    }

    // Recherche par heure entière
    if (timeStart.value || timeEnd.value) {
        if (!memory.date) return false;

        const heureMemoire = Number(memory.date.slice(11, 13));

        const debut = timeStart.value
            ? Number(timeStart.value.slice(0, 2))
            : null;

        const fin = timeEnd.value
            ? Number(timeEnd.value.slice(0, 2))
            : null;

        if (debut !== null && fin !== null) {
            if (heureMemoire < debut || heureMemoire > fin) {
                return false;
            }
        } else {
            const heureRecherche = debut !== null ? debut : fin;

            if (heureMemoire !== heureRecherche) {
                return false;
            }
        }
    }

    return true;
}


// Actualiser les résultats à chaque changement
searchWords.addEventListener("input", () => {
    openFolder(folderTitle.textContent);
});

dateStart.addEventListener("change", () => {
    openFolder(folderTitle.textContent);
});

dateEnd.addEventListener("change", () => {
    openFolder(folderTitle.textContent);
});

timeStart.addEventListener("change", () => {
    openFolder(folderTitle.textContent);
});

timeEnd.addEventListener("change", () => {
    openFolder(folderTitle.textContent);
});


// Réinitialiser toute la recherche
resetSearch.addEventListener("click", () => {
    searchWords.value = "";

    dateStart.value = "";
    dateEnd.value = "";

    timeStart.value = "";
    timeEnd.value = "";

    selectedSearchTags = [];

    afficherTagsRecherche();

    openFolder(folderTitle.textContent);
});
