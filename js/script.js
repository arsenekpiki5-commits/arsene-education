document.addEventListener('DOMContentLoaded', () => {
    // Éléments Inscription
    const zoneInscription = document.getElementById('zone-inscription');
    const sitePrincipal = document.getElementById('site-principal');
    const formInscription = document.getElementById('form-inscription');
    const inputG = document.getElementById('ins-g');
    const inputF = document.getElementById('ins-f');
    const inputT = document.getElementById('ins-t');
    const messageBienvenue = document.getElementById('message-bienvenue');

    // Éléments Site
    const grilleSemaines = document.getElementById('grille-semaines');
    const boutonsClasse = document.querySelectorAll('.btn-classe');
    const compteur = document.getElementById('compteur-panier');
    const btnOuvrirPanier = document.getElementById('btn-ouvrir-panier');
    const zoneCaisse = document.getElementById('zone-caisse');
    const titreProgramme = document.getElementById('titre-programme');
    
    let classeActive = "CM1"; 
    const PRIX_UNITAIRE = 1000;

    let profilClient = { nom: "", prenom: "", ecole: "", garcons: 0, filles: 0, total: 0 };
    const panier = { "CP1": {}, "CP2": {}, "CE1": {}, "CE2": {}, "CM1": {}, "CM2": {} };

    // --- LOGIQUE DE L'INSCRIPTION (CALCUL DU TOTAL) ---
    
    function calculerTotal() {
        const g = parseInt(inputG.value) || 0;
        const f = parseInt(inputF.value) || 0;
        inputT.value = g + f;
    }

    // Écoute en temps réel des changements sur les garçons et les filles
    inputG.addEventListener('input', calculerTotal);
    inputG.addEventListener('change', calculerTotal);
    inputF.addEventListener('input', calculerTotal);
    inputF.addEventListener('change', calculerTotal);

    // Forcer un premier calcul au chargement pour éviter le blocage à 0
    calculerTotal();

    // Soumission du formulaire
    formInscription.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // On recalcule une dernière fois par sécurité
        calculerTotal();

        profilClient.nom = document.getElementById('ins-nom').value;
        profilClient.prenom = document.getElementById('ins-prenom').value;
        profilClient.ecole = document.getElementById('ins-ecole').value;
        profilClient.garcons = parseInt(inputG.value) || 0;
        profilClient.filles = parseInt(inputF.value) || 0;
        profilClient.total = parseInt(inputT.value) || 0;

        messageBienvenue.innerHTML = `Bonjour <strong>${profilClient.prenom} ${profilClient.nom}</strong> | École : <strong>${profilClient.ecole}</strong> (${profilClient.total} élèves)`;
        zoneInscription.style.display = "none";
        sitePrincipal.style.display = "block";
        genererFiches();
    });

    // --- LOGIQUE DU CATALOGUE E-COMMERCE ---

    function mettreAJourCompteur() {
        let total = 0;
        for (let c in panier) {
            for (let s in panier[c]) { if (panier[c][s] === "panier") total++; }
        }
        compteur.innerText = total;
    }

    function genererFiches() {
        grilleSemaines.innerHTML = "";
        for (let i = 1; i <= 25; i++) {
            const nomSemaine = `Semaine ${i}`;
            const statut = panier[classeActive][nomSemaine] || null;
            const carte = document.createElement('div');
            carte.className = 'carte-semaine';
            
            let texteBouton = "Acheter";
            let couleurBouton = "#28a745";

            if (statut === "panier") { texteBouton = "🛒 Dans le panier"; couleurBouton = "#ff9f43"; } 
            else if (statut === "paye") { texteBouton = "⬇️ Fiche Word (.docx)"; couleurBouton = "#007bff"; }

            carte.innerHTML = `
                <h3>Semaine ${i}</h3>
                <p>Pack complet fiches + exercices</p>
                <div class="prix">${PRIX_UNITAIRE} FCFA</div>
                <button class="btn-acheter" style="background-color: ${couleurBouton}">${texteBouton}</button>
            `;

            carte.querySelector('.btn-acheter').addEventListener('click', () => {
                if (!panier[classeActive][nomSemaine]) {
                    panier[classeActive][nomSemaine] = "panier";
                    mettreAJourCompteur();
                    ouvrirLaCaisse();
                } else if (panier[classeActive][nomSemaine] === "paye") {
                    genererFichierWord(classeActive, nomSemaine);
                }
            });
            grilleSemaines.appendChild(carte);
        }
    }

    function ouvrirLaCaisse() {
        let articles = [];
        let total = 0;
        for (let c in panier) {
            for (let s in panier[c]) { if (panier[c][s] === "panier") { articles.push({ c, s }); total += PRIX_UNITAIRE; } }
        }
        if (articles.length === 0) {
            zoneCaisse.innerHTML = `<div class="bloc-caisse-vide"><p>Votre panier est vide. 🛍️</p></div>`;
            return;
        }

        let listeHTML = articles.map(item => `<li>• ${item.c} - ${item.s}</li>`).join('');
        zoneCaisse.innerHTML = `
            <div class="bloc-cours-visible" style="border-left-color: #ff9f43;">
                <h3>💳 Caisse & Paiement</h3>
                <p>Facture pour <strong>${profilClient.prenom} ${profilClient.nom}</strong> (${profilClient.ecole}) :</p>
                <ul style="list-style:none; padding:0; font-weight:bold; color:#555;">${listeHTML}</ul>
                <div class="prix" style="font-size: 1.6rem; margin: 20px 0;">Total : ${total} FCFA</div>
                <button id="btn-payer-maintenant" class="btn-telecharger" style="background-color:#28a745; border:none; cursor:pointer; width:100%">
                    🚀 Valider et Payer via Mobile Money
                </button>
            </div>
        `;

        document.getElementById('btn-payer-maintenant').addEventListener('click', () => {
            for (let c in panier) {
                for (let s in panier[c]) { if (panier[c][s] === "panier") panier[c][s] = "paye"; }
            }
            mettreAJourCompteur();
            genererFiches();
            zoneCaisse.innerHTML = `
                <div class="bloc-cours-visible" style="border-left-color: #28a745;">
                    <h3 style="color: #28a745; text-align:center;">🎉 Achat validé !</h3>
                    <p style="text-align:center;">Cliquez sur les boutons bleus <strong>"⬇️ Fiche Word (.docx)"</strong> ci-dessus pour télécharger vos documents avec votre en-tête horizontal personnalisé.</p>
                </div>
            `;
        });
    }

    // --- MOTEUR DE CRÉATION DU FICHIER WORD CUSTOMISÉ ---
    function genererFichierWord(classe, semaine) {
        const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType, AlignmentType } = docx;

        // Création du tableau horizontal d'en-tête (2 lignes x 3 colonnes)
        const tableauEntete = new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
                new TableRow({
                    children: [
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: `ÉCOLE: ${profilClient.ecole.toUpperCase()}`, bold: true, size: 20 })] })] }),
                        new TableCell({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `CLASSE: ${classe}`, bold: true, size: 20 })] })] }),
                        new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `ENSEIGNANT: ${profilClient.nom} ${profilClient.prenom}`, bold: true, size: 20 })] })] }),
                    ],
                }),
                new TableRow({
                    children: [
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: `Effectif G: ${profilClient.garcons}`, size: 18 })] })] }),
                        new TableCell({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Effectif F: ${profilClient.filles}`, size: 18 })] })] }),
                        new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `TOTAL: ${profilClient.total} élèves`, bold: true, size: 18 })] })] }),
                    ],
                }),
            ],
        });

        // Structure globale du document Word
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "ARSENE ÉDUCATION", bold: true, color: "007bff", size: 32 })] }),
                    new Paragraph({ text: "" }),
                    tableauEntete, 
                    new Paragraph({ text: "" }), 
                    new Paragraph({ text: "------------------------------------------------------------------------------------------------------------------------" }),
                    new Paragraph({ text: "" }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `FICHE PÉDAGOGIQUE - ${semaine.toUpperCase()}`, bold: true, size: 24, underline: {} })] }),
                    new Paragraph({ text: "" }),
                    new Paragraph({ children: [new TextRun({ text: "Contenu de la semaine :", bold: true, size: 20 })] }),
                    new Paragraph({ text: "• Exercice 1 : Dictée et questions de compréhension." }),
                    new Paragraph({ text: "• Exercice 2 : Calcul mental et résolution de problèmes." }),
                    new Paragraph({ text: "• Activité 3 : Éveil scientifique et historique." }),
                    new Paragraph({ text: "" }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Bonne séance de travail !", italics: true, color: "555555" })] }),
                ],
            }],
        });

        // Transformation en fichier téléchargeable (.docx) - Version de secours intégrée
        Packer.toBlob(doc).then(blob => {
            const url = window.URL.createObjectURL(blob);
            
            const a = document.createElement("a");
            a.href = url;
            a.download = `Arsene_Education_${classe}_${semaine.replace(" ", "_")}.docx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            // Bouton de secours visible en bas si le navigateur bloque le clic fantôme
            const zoneCaisseAjustee = document.getElementById('zone-caisse');
            zoneCaisseAjustee.innerHTML += `
                <div style="margin-top: 20px; padding: 15px; background: #fff3cd; border: 1px solid #ffeeba; border-radius: 5px; text-align: center;">
                    <p style="color: #856404; margin: 0 0 10px 0; font-weight: bold;">📥 Prêt pour l'enregistrement !</p>
                    <a href="${url}" download="Arsene_Education_${classe}_${semaine.replace(" ", "_")}.docx" style="display: inline-block; background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        Cliquez ici pour sauvegarder le fichier Word
                    </a>
                </div>
            `;
        });
    }

    btnOuvrirPanier.addEventListener('click', ouvrirLaCaisse);
    boutonsClasse.forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelector('.btn-classe.active').classList.remove('active');
            btn.classList.add('active');
            classeActive = btn.dataset.classe;
            titreProgramme.innerText = `Programme ${classeActive}`;
            genererFiches();
        });
    });

    genererFiches();
});