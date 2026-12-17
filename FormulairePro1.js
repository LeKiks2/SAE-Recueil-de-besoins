"use strict";

const leFormulaire = document.getElementById("leFormulaire");
const resumeErreurs = document.getElementById("resumeErreurs");
const confirmation = document.getElementById("confirmation");
const champSiret = document.getElementById("siret");
const champRaisonSociale = document.getElementById("raisonSociale");
const statutSiret = document.getElementById("statutSiret");

const enleverSeparateurs = (texte) => texte.replace(/[\s.\-]/g, "");

/* Une règle par champ : renvoie "" si le champ est valide, sinon le message d'erreur */
const regles = [
	{
		id: "groupeTypeEntite", idTitre: "labelTypeEntite", libelle: "Type d'entité",
		verifier: () => leFormulaire.querySelector('input[name="typeEntite"]:checked') ? "" : "Choisissez un type d'entité."
	},
	{
		id: "siret", idTitre: "labelSiret", libelle: "Numéro SIRET",
		verifier: (v) => /^\d{14}$/.test(enleverSeparateurs(v)) ? "" : "Le numéro SIRET doit contenir 14 chiffres (exemple : 123 456 789 00012)."
	},
	{
		id: "raisonSociale", idTitre: "labelRaisonSociale", libelle: "Raison sociale ou nom de la collectivité",
		verifier: (v) => v.trim() ? "" : "Indiquez la raison sociale ou le nom de la collectivité."
	},
	{
		id: "nomPrenom", idTitre: "labelNomPrenom", libelle: "Nom et prénom de l'interlocuteur",
		verifier: (v) => v.trim().split(/\s+/).filter(Boolean).length >= 2 ? "" : "Indiquez votre nom et votre prénom."
	},
	{
		id: "fonction", idTitre: "labelFonction", libelle: "Fonction / Poste",
		verifier: (v) => v ? "" : "Choisissez une fonction dans la liste."
	},
	{
		id: "telephone", idTitre: "labelTelephone", libelle: "Téléphone direct",
		verifier: (v) => /^(?:\+33|0033|0)[1-9]\d{8}$/.test(enleverSeparateurs(v)) ? "" : "Indiquez un numéro de téléphone français valide (exemple : 05 65 00 00 00)."
	},
	{
		id: "leMail", idTitre: "labelLeMail", libelle: "Adresse e-mail professionnelle",
		verifier: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Indiquez une adresse e-mail valide (exemple : prenom.nom@entreprise.fr)."
	},
	{
		id: "adresse", idTitre: "labelAdresse", libelle: "Adresse ou commune + code postal du chantier",
		verifier: (v) => /\b\d{5}\b/.test(v) && v.trim().length >= 7 ? "" : "Indiquez l'adresse ou la commune, suivie du code postal à 5 chiffres (exemple : Rodez 12000)."
	},
	{
		id: "groupeCompetences", idTitre: "labelCompetences", libelle: "Compétences recherchées",
		verifier: () => leFormulaire.querySelector('input[name="competences"]:checked') ? "" : "Choisissez au moins une compétence."
	}
];

/* Le champ à mettre en avant : pour un groupe de boutons radio, le premier bouton */
function champCible(element) {
	return element.matches("fieldset") ? element.querySelector("input") : element;
}

function afficherErreur(regle, message) {
	const element = document.getElementById(regle.id);
	const zoneErreur = document.getElementById("erreur-" + regle.id);
	/* Le mot « Erreur » rend l'information accessible sans dépendre de la couleur */
	zoneErreur.textContent = message ? "Erreur : " + message : "";
	if (!element.matches("fieldset")) {
		element.classList.toggle("is-invalid", Boolean(message));
		element.setAttribute("aria-invalid", message ? "true" : "false");
	}
}

function verifierChamp(regle) {
	const element = document.getElementById(regle.id);
	const message = regle.verifier(element.value || "");
	afficherErreur(regle, message);
	return message;
}

/* Le titre du champ passe en rouge (policeRouge), puis redevient noir (policeNoire) */
const DUREE_TITRE_ROUGE = 3000; /* en millisecondes */
const minuteursTitres = {};

function signalerTitre(regle) {
	const titre = document.getElementById(regle.idTitre);
	clearTimeout(minuteursTitres[regle.id]);
	titre.classList.remove("policeNoire");
	titre.classList.add("policeRouge");
	minuteursTitres[regle.id] = setTimeout(() => {
		titre.classList.remove("policeRouge");
		titre.classList.add("policeNoire");
	}, DUREE_TITRE_ROUGE);
}

function afficherResume(erreurs) {
	resumeErreurs.replaceChildren();
	if (erreurs.length === 0) {
		resumeErreurs.hidden = true;
		return;
	}
	const titre = document.createElement("h2");
	titre.className = "fs-5";
	titre.textContent = erreurs.length === 1
		? "Le formulaire contient 1 erreur à corriger"
		: "Le formulaire contient " + erreurs.length + " erreurs à corriger";
	const liste = document.createElement("ul");
	liste.className = "mb-0";
	erreurs.forEach(({ regle, message }) => {
		const ligne = document.createElement("li");
		const lien = document.createElement("a");
		lien.href = "#" + regle.id;
		lien.className = "alert-link";
		lien.textContent = regle.libelle + " : " + message;
		lien.addEventListener("click", (evenement) => {
			evenement.preventDefault();
			champCible(document.getElementById(regle.id)).focus();
		});
		ligne.appendChild(lien);
		liste.appendChild(ligne);
	});
	resumeErreurs.append(titre, liste);
	resumeErreurs.hidden = false;
}

/* Vérification champ par champ : quand on quitte le champ, puis en direct une fois l'erreur affichée */
regles.forEach((regle) => {
	const element = document.getElementById(regle.id);
	element.addEventListener(element.matches("fieldset") ? "change" : "blur", () => {
		if (verifierChamp(regle)) signalerTitre(regle);
	});
	element.addEventListener("input", () => {
		if (element.getAttribute("aria-invalid") === "true") verifierChamp(regle);
	});
});

leFormulaire.addEventListener("submit", (evenement) => {
	evenement.preventDefault();
	confirmation.hidden = true;

	const erreurs = regles
		.map((regle) => ({ regle, message: verifierChamp(regle) }))
		.filter((resultat) => resultat.message);

	afficherResume(erreurs);
	erreurs.forEach(({ regle }) => signalerTitre(regle));
	if (erreurs.length > 0) {
		resumeErreurs.focus(); /* Le lecteur d'écran annonce le résumé, puis chaque lien mène au champ */
		return;
	}

	const donneesEtape1 = {
		typeEntite: leFormulaire.querySelector('input[name="typeEntite"]:checked').value,
		raisonSociale: champRaisonSociale.value.trim(),
		siret: enleverSeparateurs(champSiret.value),
		nomPrenom: document.getElementById("nomPrenom").value.trim(),
		fonction: document.getElementById("fonction").value,
		telephone: enleverSeparateurs(document.getElementById("telephone").value),
		mail: document.getElementById("leMail").value.trim(),
		adresseChantier: document.getElementById("adresse").value.trim(),
		competences: [...leFormulaire.querySelectorAll('input[name="competences"]:checked')].map((c) => c.value)
	};
	/* À COMPLÉTER : envoyer donneesEtape1 au serveur ou passer à l'étape 2 */
	console.log(donneesEtape1);

	confirmation.textContent = "L'étape 1 est validée. Vous pouvez passer à l'étape suivante.";
	confirmation.hidden = false;
	confirmation.focus();
});

/* ---------- Pré-remplissage via l'API Annuaire des Entreprises ---------- */
let dernierSiretRecherche = "";
let rechercheEnCours = null;

champRaisonSociale.addEventListener("input", () => delete champRaisonSociale.dataset.auto);

async function rechercherEntreprise() {
	const siret = enleverSeparateurs(champSiret.value);
	if (!/^\d{14}$/.test(siret) || siret === dernierSiretRecherche) return;
	dernierSiretRecherche = siret;

	if (rechercheEnCours) rechercheEnCours.abort();
	rechercheEnCours = new AbortController();
	statutSiret.textContent = "Recherche de l'entreprise en cours…";

	try {
		const reponse = await fetch(
			"https://recherche-entreprises.api.gouv.fr/search?per_page=1&q=" + siret,
			{ signal: rechercheEnCours.signal }
		);
		if (!reponse.ok) throw new Error("Réponse " + reponse.status);
		const donnees = await reponse.json();
		const entreprise = donnees.results && donnees.results[0];

		if (!entreprise) {
			statutSiret.textContent = "Aucune entreprise trouvée pour ce numéro. Vérifiez le numéro ou saisissez la raison sociale à la main.";
			return;
		}
		const nom = entreprise.nom_complet || entreprise.nom_raison_sociale || "";
		/* On ne remplace pas ce que la personne a tapé elle-même */
		if (nom && (!champRaisonSociale.value.trim() || champRaisonSociale.dataset.auto === "oui")) {
			champRaisonSociale.value = nom;
			champRaisonSociale.dataset.auto = "oui";
			if (champRaisonSociale.getAttribute("aria-invalid") === "true") {
				verifierChamp(regles.find((regle) => regle.id === "raisonSociale"));
			}
		}
		statutSiret.textContent = "Entreprise trouvée : " + nom + ". La raison sociale a été remplie, vous pouvez la modifier.";
	} catch (erreur) {
		if (erreur.name === "AbortError") return;
		dernierSiretRecherche = "";
		statutSiret.textContent = "La recherche automatique est indisponible. Saisissez la raison sociale à la main.";
	}
}

champSiret.addEventListener("input", rechercherEntreprise);
champSiret.addEventListener("blur", rechercherEntreprise);
