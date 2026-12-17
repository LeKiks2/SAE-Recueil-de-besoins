"use strict";

const leFormulaire = document.getElementById("leFormulaire");
const resumeErreurs = document.getElementById("resumeErreurs");
const confirmation = document.getElementById("confirmation");

/* Une règle par champ : renvoie "" si le champ est valide, sinon le message d'erreur */
const regles = [
	{
		id: "typeBien", idTitre: "labelTypeBien", libelle: "Type de bâtiment",
		verifier: (v) => v ? "" : "Choisissez un type de bâtiment dans la liste."
	},
	{
		id: "groupeNatureProjet", idTitre: "labelNature", libelle: "Nature du projet",
		verifier: () => leFormulaire.querySelector('input[name="natureProjet"]:checked') ? "" : "Choisissez la nature du projet."
	},
	{
		/* Facultatif : valide si vide, sinon la surface doit être comprise entre 1 et 2000 m² */
		id: "surface", idTitre: "labelSurface", libelle: "Surface estimée",
		verifier: (v) => {
			if (v.trim() === "") return "";
			const surface = parseFloat(v);
			return surface > 0 && surface <= 2000 ? "" : "Indiquez une surface comprise entre 1 et 2000 m² (ou laissez le champ vide).";
		}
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

	const surface = document.getElementById("surface").value.trim();
	const donneesEtape2 = {
		typeBien: document.getElementById("typeBien").value,
		natureProjet: leFormulaire.querySelector('input[name="natureProjet"]:checked').value,
		anciennete: document.getElementById("anciennete").value,
		surface: surface === "" ? null : parseFloat(surface),
		precisions: document.getElementById("precisions").value.trim()
	};
	/* À COMPLÉTER : envoyer donneesEtape2 au serveur ou passer à l'étape 3 */
	console.log(donneesEtape2);

	confirmation.textContent = "L'étape 2 est validée. Vous pouvez passer à l'étape suivante.";
	confirmation.hidden = false;
	confirmation.focus();
});
