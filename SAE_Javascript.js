class DOMAnimations {
	/**
	 * Masque un élément avec un effet de repli
	 * @param {HTMLElement} element
	 * @param {Number} duration
	 * @returns {Promise<boolean>}
	 */
	static slideUp(element, duration = 400) {
		return new Promise(function (resolve) {
			element.style.height = element.offsetHeight + 'px';
			element.style.transitionProperty = 'height, margin, padding';
			element.style.transitionDuration = duration + 'ms';
			element.offsetHeight;
			element.style.overflow = 'hidden';
			element.style.height = 0;
			element.style.paddingTop = 0;
			element.style.paddingBottom = 0;
			element.style.marginTop = 0;
			element.style.marginBottom = 0;
			window.setTimeout(function () {
				element.style.display = 'none';
				element.style.removeProperty('height');
				element.style.removeProperty('padding-top');
				element.style.removeProperty('padding-bottom');
				element.style.removeProperty('margin-top');
				element.style.removeProperty('margin-bottom');
				element.style.removeProperty('overflow');
				element.style.removeProperty('transition-duration');
				element.style.removeProperty('transition-property');
				resolve(false);
			}, duration);
		});
	}

	/**
	 * Affiche un élément avec un effet de dépliement
	 * @param {HTMLElement} element
	 * @param {Number} duration
	 * @returns {Promise<boolean>}
	 */
	static slideDown(element, duration = 400) {
		return new Promise(function (resolve) {
			element.style.removeProperty('display');
			let display = window.getComputedStyle(element).display;
			if (display === 'none') display = 'block';
			element.style.display = display;
			let height = element.offsetHeight;
			element.style.overflow = 'hidden';
			element.style.height = 0;
			element.style.paddingTop = 0;
			element.style.paddingBottom = 0;
			element.style.marginTop = 0;
			element.style.marginBottom = 0;
			element.offsetHeight;
			element.style.transitionProperty = 'height, margin, padding';
			element.style.transitionDuration = duration + 'ms';
			element.style.height = height + 'px';
			element.style.removeProperty('padding-top');
			element.style.removeProperty('padding-bottom');
			element.style.removeProperty('margin-top');
			element.style.removeProperty('margin-bottom');
			window.setTimeout(function () {
				element.style.removeProperty('height');
				element.style.removeProperty('overflow');
				element.style.removeProperty('transition-duration');
				element.style.removeProperty('transition-property');
				resolve(true);
			}, duration);
		});
	}
}

/* Vérification de la syntaxe de l'adresse e-mail */
function isEmailValide(monEmail) {
	var regEmail = new RegExp('^[0-9a-z._-]+@{1}[0-9a-z.-]{2,}[.]{1}[a-z]{2,5}$', 'i');
	return regEmail.test(monEmail);
}

/* Vérification d'un numéro de téléphone français à 10 chiffres */
function isTelValide(monTel) {
	var telNettoye = monTel.replace(/\s+/g, '');
	var regTel = new RegExp('^0[1-9][0-9]{8}$');
	return regTel.test(telNettoye);
}

/* Liste des champs à corriger, affichée à l'utilisateur à l'envoi */
var champsManquants = [];

/* Renvoie le nom d'un champ à partir de son label (sans les " :" et le "*") */
function nomDuChamp(label) {
	if (label.id === 'labelRgpd') {
		return 'Consentement RGPD';
	}
	return label.textContent.split(' :')[0].trim();
}

/* Fonction principale de validation du formulaire */
function testFormulaire() {
	var toutOK = true;
	champsManquants = []; // On repart d'une liste vide à chaque test

	// 2. Vérification Nom et Prénom (minimum 3 caractères)
	var leNom = document.getElementById('leNom');
	var labelLeNom = document.getElementById('labelLeNom');
	if (leNom.value.trim().length < 3) {
		labelLeNom.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelLeNom));
		labelLeNom.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelLeNom.classList.remove('policeRouge');
		labelLeNom.classList.add('policeNoire');
	}

	// 3. Vérification Téléphone
	var telephone = document.getElementById('telephone');
	var labelTel = document.getElementById('labelTel');
	if (!isTelValide(telephone.value)) {
		labelTel.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelTel));
		labelTel.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelTel.classList.remove('policeRouge');
		labelTel.classList.add('policeNoire');
	}

	// 4. Vérification Adresse e-mail
	var leMail = document.getElementById('leMail');
	var labelLeMail = document.getElementById('labelLeMail');
	if (!isEmailValide(leMail.value)) {
		labelLeMail.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelLeMail));
		labelLeMail.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelLeMail.classList.remove('policeRouge');
		labelLeMail.classList.add('policeNoire');
	}

	// 5. Vérification Code postal et Commune (minimum 5 caractères)
	var commune = document.getElementById('commune');
	var labelCommune = document.getElementById('labelCommune');
	if (commune.value.trim().length < 5) {
		labelCommune.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelCommune));
		labelCommune.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelCommune.classList.remove('policeRouge');
		labelCommune.classList.add('policeNoire');
	}

	// 6. Vérification Type de logement
	var typeBien = document.getElementById('typeBien');
	var labelTypeBien = document.getElementById('labelTypeBien');
	if (typeBien.value === "") {
		labelTypeBien.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelTypeBien));
		labelTypeBien.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelTypeBien.classList.remove('policeRouge');
		labelTypeBien.classList.add('policeNoire');
	}

	// 7. Vérification Nature du projet
	var labelNature = document.getElementById('labelNature');
	var natureCochee = document.querySelector('input[name="natureProjet"]:checked');
	if (!natureCochee) {
		labelNature.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelNature));
		labelNature.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelNature.classList.remove('policeRouge');
		labelNature.classList.add('policeNoire');
	}

	// 8. Vérification Prestations souhaitées (au moins 1 case cochée)
	var labelPrestations = document.getElementById('labelPrestations');
	var nbPrestations = document.querySelectorAll('.prestation-cb:checked').length;
	if (nbPrestations === 0) {
		labelPrestations.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelPrestations));
		labelPrestations.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelPrestations.classList.remove('policeRouge');
		labelPrestations.classList.add('policeNoire');
	}

	// 9. Vérification Surface estimée (si renseignée, doit être > 0)
	var surface = document.getElementById('surface');
	var labelSurface = document.getElementById('labelSurface');
	if (surface.value !== "" && (parseFloat(surface.value) <= 0 || parseFloat(surface.value) > 2000)) {
		labelSurface.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelSurface));
		labelSurface.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelSurface.classList.remove('policeRouge');
		labelSurface.classList.add('policeNoire');
	}

	// 10. Vérification Délai souhaité
	var delai = document.getElementById('delai');
	var labelDelai = document.getElementById('labelDelai');
	if (delai.value === "") {
		labelDelai.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelDelai));
		labelDelai.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelDelai.classList.remove('policeRouge');
		labelDelai.classList.add('policeNoire');
	}

	// 11. Vérification RGPD obligatoire
	var rgpd = document.getElementById('rgpd');
	var labelRgpd = document.getElementById('labelRgpd');
	if (!rgpd.checked) {
		labelRgpd.classList.add('policeRouge');
		champsManquants.push(nomDuChamp(labelRgpd));
		labelRgpd.classList.remove('policeNoire');
		toutOK = false;
	} else {
		labelRgpd.classList.remove('policeRouge');
		labelRgpd.classList.add('policeNoire');
	}

	return toutOK;
}

// Exécution au chargement complet de la page
document.addEventListener('DOMContentLoaded', function () {

	// Dépliement dynamique des détails menuiseries avec DOMAnimations
	var checkMenuiseries = document.getElementById('menuiseries');
	var blocMenuiseries = document.getElementById('blocDetailsMenuiseries');

	checkMenuiseries.addEventListener('change', function () {
		if (this.checked) {
			DOMAnimations.slideDown(blocMenuiseries, 400);
		} else {
			DOMAnimations.slideUp(blocMenuiseries, 400);
		}
	});

	// Vérification de la taille des fichiers joints (Max 10 Mo)
	var inputDocuments = document.getElementById('documents');
	var labelDocuments = document.getElementById('labelDocuments');

	inputDocuments.addEventListener('change', function () {
		var tailleMax = 10 * 1024 * 1024; // 10 Mo
		var tropLourd = false;

		for (var i = 0; i < this.files.length; i++) {
			if (this.files[i].size > tailleMax) {
				tropLourd = true;
				break;
			}
		}

		if (tropLourd) {
			alert("Un des fichiers sélectionnés dépasse la limite autorisée de 10 Mo.");
			labelDocuments.classList.add('policeRouge');
			this.value = "";
		} else {
			labelDocuments.classList.remove('policeRouge');
		}
	});

	// Écouteur sur la soumission du formulaire
	var monFormulaire = document.getElementById('leFormulaire');
	var zoneMessage = document.getElementById('zoneMessage');

	monFormulaire.addEventListener('submit', function (e) {
		e.preventDefault(); // Empêche le rechargement de la page

		if (testFormulaire()) {
			zoneMessage.className = "alert alert-success mt-3";
			zoneMessage.textContent = "Votre demande a bien été validée ! Un conseiller du Groupe Belet Isolation vous recontactera très bientot.";
			monFormulaire.reset();
			DOMAnimations.slideUp(blocMenuiseries, 300);
			zoneMessage.scrollIntoView({ behavior: "smooth", block: "center" });
		} else {
			zoneMessage.className = "";   // On efface un ancien message de réussite
			zoneMessage.textContent = "";
			// Fenêtre d'alerte avec la liste des champs à remplir ou corriger
			alert("Merci de remplir ou corriger :\n- " + champsManquants.join("\n- "));
		}
	});

});
