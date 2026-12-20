// "ReverseSync" page of the GL.iNet admin panel (Applications).
// The panel loads /views/gl-sdk4-ui-<view>.common.js and runs it with eval:
// module.exports is the Vue 2 component of the page.
// Hand-written (render function, no build step); the package gzips it like
// the firmware's own views.
module.exports = (function () {
	"use strict";

	function rpc(method, params, timeout) {
		return window.$rpcRequest("call", ["sid", "reversesync", method, params || {}],
			{ timeout: timeout || 30000 });
	}

	// Output of "reversesync check" (always in English):
	//   rename AA:BB:... 192.168.1.20 "old" -> "new"
	//   Dry run: 40 clients, 37 named by DNS, 2 to rename
	var RENAME = /^\s*rename\s+(\S+)\s+(\S+)\s+"(.*)" -> "(.*)"\s*$/;
	var SUMMARY = /^Dry run: (\d+) clients, (\d+) named by DNS, (\d+) to rename/;

	// Page texts. The language follows the admin panel ($i18n.locale);
	// English is used for any other language, as in the panel itself.
	var TEXTS = {
		en: {
			tips: "The name of each device on the Clients page comes from your DNS server's reverse DNS (PTR). " +
				"Only the icon is set by hand: a name typed on the Clients page is replaced on the next pass.",
			settings: "Settings",
			service: "Service: {s}",
			disabled: "disabled",
			running: "running, one pass every {n} s",
			stopped: "enabled but stopped (see the log)",
			dns: "DNS server (IPv4)",
			interval: "Seconds between passes (30 minimum)",
			strip: "Short name (“nas” instead of “nas.domain.lan”)",
			persist: "Reinstall after a firmware upgrade",
			persist_desc: "A firmware upgrade removes packages installed by hand. At the first boot after it, ReverseSync downloads its latest release from GitHub and reinstalls itself. The settings are kept by the upgrade either way.",
			version: "Version {v}",
			update_available: "Version {v} is available (installed: {cur}).",
			update: "Update",
			update_ok: "Update installed: the page reloads.",
			update_failed: "Update failed: {msg}",
			status_title: "Status",
			last_pass: "Last pass at {t}: {total} clients, {changed} renamed, {failed} failed",
			next_pass: "Next pass at {t}",
			no_pass: "No pass yet",
			err_st_dns: "The DNS server did not answer",
			err_st_source: "No name source answered",
			err_st_router: "The router's client list could not be read",
			need_dns: "Enter the IPv4 address of your DNS server and apply, then run a simulation before turning the service on.",
			advanced: "Advanced",
			apply_renames: "Apply renames ({n})",
			minutes: "{n} min",
			every: "Interval between passes",
			apply: "Apply",
			simulation: "Simulation",
			sim_desc: "Shows the devices that would be renamed, without changing anything.",
			run_sim: "Run simulation",
			sync_now: "Sync now",
			device: "Device",
			ip: "IP",
			current: "Current name",
			dns_name: "DNS name",
			empty: "(empty)",
			summary: "{total} clients, {named} named by DNS, {changed} to rename",
			no_result: "No result",
			log: "Log",
			refresh: "Refresh",
			log_empty: "Log empty: the service only writes renames and errors.",
			err_bad_ip: "Invalid IPv4 address for the DNS server",
			err_bad_interval: "Invalid interval (30 seconds minimum)",
			err_bad_params: "Missing parameters",
			err_bad_job: "Unknown task",
			err_timeout: "No answer from the router after 2 minutes"
		},
		fr: {
			tips: "Le nom de chaque appareil de la page Clients vient du DNS inverse (PTR) de votre serveur DNS. " +
				"Seule l'icône se règle à la main : un nom saisi dans la page Clients est remplacé au passage suivant.",
			settings: "Réglages",
			service: "Service : {s}",
			disabled: "désactivé",
			running: "actif, un passage toutes les {n} s",
			stopped: "activé mais arrêté (voir le journal)",
			dns: "Serveur DNS (IPv4)",
			interval: "Secondes entre deux passages (30 au minimum)",
			strip: "Nom court (« nas » au lieu de « nas.domaine.lan »)",
			persist: "Réinstaller après une mise à jour du firmware",
			persist_desc: "Une mise à jour du firmware supprime les paquets installés à la main. Au premier démarrage qui suit, ReverseSync télécharge sa dernière version sur GitHub et se réinstalle. Les réglages sont conservés par la mise à jour dans tous les cas.",
			version: "Version {v}",
			update_available: "La version {v} est disponible (installée : {cur}).",
			update: "Mettre à jour",
			update_ok: "Mise à jour installée : la page se recharge.",
			update_failed: "Échec de la mise à jour : {msg}",
			status_title: "État",
			last_pass: "Dernier passage à {t} : {total} clients, {changed} renommés, {failed} en échec",
			next_pass: "Prochain passage à {t}",
			no_pass: "Aucun passage pour l'instant",
			err_st_dns: "Le serveur DNS n'a pas répondu",
			err_st_source: "Aucune source de noms n'a répondu",
			err_st_router: "La liste des clients du routeur n'a pas pu être lue",
			need_dns: "Saisissez l'adresse IPv4 de votre serveur DNS et appliquez, puis lancez une simulation avant d'activer le service.",
			advanced: "Avancé",
			apply_renames: "Appliquer les renommages ({n})",
			minutes: "{n} min",
			every: "Intervalle entre deux passages",
			apply: "Appliquer",
			simulation: "Simulation",
			sim_desc: "Montre les appareils qui seraient renommés, sans rien modifier.",
			run_sim: "Lancer la simulation",
			sync_now: "Synchroniser maintenant",
			device: "Appareil",
			ip: "IP",
			current: "Nom actuel",
			dns_name: "Nom DNS",
			empty: "(vide)",
			summary: "{total} clients, {named} nommés par le DNS, {changed} à renommer",
			no_result: "Aucun résultat",
			log: "Journal",
			refresh: "Actualiser",
			log_empty: "Journal vide : le service n'écrit que les renommages et les erreurs.",
			err_bad_ip: "Adresse IPv4 du serveur DNS invalide",
			err_bad_interval: "Intervalle invalide (30 secondes au minimum)",
			err_bad_params: "Paramètres manquants",
			err_bad_job: "Tâche inconnue",
			err_timeout: "Pas de réponse du routeur après 2 minutes"
		},
		de: {
			tips: "Der Name jedes Geräts auf der Seite Clients stammt aus dem Reverse-DNS (PTR) Ihres DNS-Servers. " +
				"Nur das Symbol wird von Hand eingestellt: Ein auf der Seite Clients eingegebener Name wird beim nächsten Durchlauf ersetzt.",
			settings: "Einstellungen",
			service: "Dienst: {s}",
			disabled: "deaktiviert",
			running: "aktiv, ein Durchlauf alle {n} s",
			stopped: "aktiviert, aber angehalten (siehe Protokoll)",
			dns: "DNS-Server (IPv4)",
			interval: "Sekunden zwischen zwei Durchläufen (mindestens 30)",
			strip: "Kurzname („nas“ statt „nas.domain.lan“)",
			persist: "Nach einem Firmware-Update neu installieren",
			persist_desc: "Ein Firmware-Update entfernt von Hand installierte Pakete. Beim ersten Start danach lädt ReverseSync seine neueste Version von GitHub herunter und installiert sich neu. Die Einstellungen bleiben beim Update in jedem Fall erhalten.",
			version: "Version {v}",
			update_available: "Version {v} ist verfügbar (installiert: {cur}).",
			update: "Aktualisieren",
			update_ok: "Update installiert: Die Seite wird neu geladen.",
			update_failed: "Update fehlgeschlagen: {msg}",
			status_title: "Status",
			last_pass: "Letzter Durchlauf um {t}: {total} Clients, {changed} umbenannt, {failed} fehlgeschlagen",
			next_pass: "Nächster Durchlauf um {t}",
			no_pass: "Noch kein Durchlauf",
			err_st_dns: "Der DNS-Server hat nicht geantwortet",
			err_st_source: "Keine Namensquelle hat geantwortet",
			err_st_router: "Die Client-Liste des Routers konnte nicht gelesen werden",
			need_dns: "Geben Sie die IPv4-Adresse Ihres DNS-Servers ein und übernehmen Sie sie. Starten Sie dann eine Simulation, bevor Sie den Dienst einschalten.",
			advanced: "Erweitert",
			apply_renames: "Umbenennungen anwenden ({n})",
			minutes: "{n} Min.",
			every: "Abstand zwischen zwei Durchläufen",
			apply: "Übernehmen",
			simulation: "Simulation",
			sim_desc: "Zeigt die Geräte, die umbenannt würden, ohne etwas zu ändern.",
			run_sim: "Simulation starten",
			sync_now: "Jetzt synchronisieren",
			device: "Gerät",
			ip: "IP",
			current: "Aktueller Name",
			dns_name: "DNS-Name",
			empty: "(leer)",
			summary: "{total} Clients, {named} per DNS benannt, {changed} umzubenennen",
			no_result: "Kein Ergebnis",
			log: "Protokoll",
			refresh: "Aktualisieren",
			log_empty: "Protokoll leer: Der Dienst schreibt nur Umbenennungen und Fehler.",
			err_bad_ip: "Ungültige IPv4-Adresse des DNS-Servers",
			err_bad_interval: "Ungültiges Intervall (mindestens 30 Sekunden)",
			err_bad_params: "Fehlende Parameter",
			err_bad_job: "Unbekannte Aufgabe",
			err_timeout: "Keine Antwort vom Router nach 2 Minuten"
		},
		es: {
			tips: "El nombre de cada dispositivo de la página Clientes procede del DNS inverso (PTR) de su servidor DNS. " +
				"Solo el icono se ajusta a mano: un nombre escrito en la página Clientes se sustituye en la siguiente pasada.",
			settings: "Ajustes",
			service: "Servicio: {s}",
			disabled: "desactivado",
			running: "activo, una pasada cada {n} s",
			stopped: "activado pero detenido (ver el registro)",
			dns: "Servidor DNS (IPv4)",
			interval: "Segundos entre dos pasadas (mínimo 30)",
			strip: "Nombre corto («nas» en lugar de «nas.dominio.lan»)",
			persist: "Reinstalar tras una actualización del firmware",
			persist_desc: "Una actualización del firmware elimina los paquetes instalados a mano. En el primer arranque posterior, ReverseSync descarga su última versión de GitHub y se reinstala. Los ajustes se conservan en cualquier caso.",
			version: "Versión {v}",
			update_available: "La versión {v} está disponible (instalada: {cur}).",
			update: "Actualizar",
			update_ok: "Actualización instalada: la página se recarga.",
			update_failed: "Error en la actualización: {msg}",
			status_title: "Estado",
			last_pass: "Última pasada a las {t}: {total} clientes, {changed} renombrados, {failed} con error",
			next_pass: "Próxima pasada a las {t}",
			no_pass: "Todavía ninguna pasada",
			err_st_dns: "El servidor DNS no respondió",
			err_st_source: "Ninguna fuente de nombres respondió",
			err_st_router: "No se pudo leer la lista de clientes del router",
			need_dns: "Introduzca la dirección IPv4 de su servidor DNS y aplique; luego inicie una simulación antes de activar el servicio.",
			advanced: "Avanzado",
			apply_renames: "Aplicar los cambios de nombre ({n})",
			minutes: "{n} min",
			every: "Intervalo entre pasadas",
			apply: "Aplicar",
			simulation: "Simulación",
			sim_desc: "Muestra los dispositivos que se renombrarían, sin cambiar nada.",
			run_sim: "Iniciar simulación",
			sync_now: "Sincronizar ahora",
			device: "Dispositivo",
			ip: "IP",
			current: "Nombre actual",
			dns_name: "Nombre DNS",
			empty: "(vacío)",
			summary: "{total} clientes, {named} con nombre DNS, {changed} por renombrar",
			no_result: "Sin resultados",
			log: "Registro",
			refresh: "Actualizar",
			log_empty: "Registro vacío: el servicio solo escribe los cambios de nombre y los errores.",
			err_bad_ip: "Dirección IPv4 del servidor DNS no válida",
			err_bad_interval: "Intervalo no válido (mínimo 30 segundos)",
			err_bad_params: "Faltan parámetros",
			err_bad_job: "Tarea desconocida",
			err_timeout: "Sin respuesta del router tras 2 minutos"
		},
		it: {
			tips: "Il nome di ogni dispositivo nella pagina Client proviene dal DNS inverso (PTR) del tuo server DNS. " +
				"Solo l'icona si imposta a mano: un nome inserito nella pagina Client viene sostituito al passaggio successivo.",
			settings: "Impostazioni",
			service: "Servizio: {s}",
			disabled: "disattivato",
			running: "attivo, un passaggio ogni {n} s",
			stopped: "attivato ma fermo (vedi il registro)",
			dns: "Server DNS (IPv4)",
			interval: "Secondi tra due passaggi (minimo 30)",
			strip: "Nome breve («nas» invece di «nas.dominio.lan»)",
			persist: "Reinstalla dopo un aggiornamento del firmware",
			persist_desc: "Un aggiornamento del firmware rimuove i pacchetti installati a mano. Al primo avvio successivo, ReverseSync scarica la sua ultima versione da GitHub e si reinstalla. Le impostazioni vengono comunque conservate.",
			version: "Versione {v}",
			update_available: "È disponibile la versione {v} (installata: {cur}).",
			update: "Aggiorna",
			update_ok: "Aggiornamento installato: la pagina si ricarica.",
			update_failed: "Aggiornamento non riuscito: {msg}",
			status_title: "Stato",
			last_pass: "Ultimo passaggio alle {t}: {total} client, {changed} rinominati, {failed} non riusciti",
			next_pass: "Prossimo passaggio alle {t}",
			no_pass: "Ancora nessun passaggio",
			err_st_dns: "Il server DNS non ha risposto",
			err_st_source: "Nessuna fonte di nomi ha risposto",
			err_st_router: "Impossibile leggere l'elenco dei client del router",
			need_dns: "Inserisci l'indirizzo IPv4 del tuo server DNS e applica, poi avvia una simulazione prima di attivare il servizio.",
			advanced: "Avanzate",
			apply_renames: "Applica le ridenominazioni ({n})",
			minutes: "{n} min",
			every: "Intervallo tra due passaggi",
			apply: "Applica",
			simulation: "Simulazione",
			sim_desc: "Mostra i dispositivi che verrebbero rinominati, senza modificare nulla.",
			run_sim: "Avvia simulazione",
			sync_now: "Sincronizza ora",
			device: "Dispositivo",
			ip: "IP",
			current: "Nome attuale",
			dns_name: "Nome DNS",
			empty: "(vuoto)",
			summary: "{total} client, {named} con nome DNS, {changed} da rinominare",
			no_result: "Nessun risultato",
			log: "Registro",
			refresh: "Aggiorna",
			log_empty: "Registro vuoto: il servizio scrive solo le ridenominazioni e gli errori.",
			err_bad_ip: "Indirizzo IPv4 del server DNS non valido",
			err_bad_interval: "Intervallo non valido (minimo 30 secondi)",
			err_bad_params: "Parametri mancanti",
			err_bad_job: "Attività sconosciuta",
			err_timeout: "Nessuna risposta dal router dopo 2 minuti"
		},
		nl: {
			tips: "De naam van elk apparaat op de pagina Clients komt uit de reverse DNS (PTR) van je DNS-server. " +
				"Alleen het pictogram stel je met de hand in: een naam die op de pagina Clients wordt ingevoerd, wordt bij de volgende ronde vervangen.",
			settings: "Instellingen",
			service: "Dienst: {s}",
			disabled: "uitgeschakeld",
			running: "actief, één ronde per {n} s",
			stopped: "ingeschakeld maar gestopt (zie het logboek)",
			dns: "DNS-server (IPv4)",
			interval: "Seconden tussen twee rondes (minimaal 30)",
			strip: "Korte naam („nas” in plaats van „nas.domein.lan”)",
			persist: "Opnieuw installeren na een firmware-update",
			persist_desc: "Een firmware-update verwijdert met de hand geïnstalleerde pakketten. Bij de eerste start daarna downloadt ReverseSync zijn nieuwste versie van GitHub en installeert zichzelf opnieuw. De instellingen blijven in elk geval bewaard.",
			version: "Versie {v}",
			update_available: "Versie {v} is beschikbaar (geïnstalleerd: {cur}).",
			update: "Bijwerken",
			update_ok: "Update geïnstalleerd: de pagina wordt herladen.",
			update_failed: "Update mislukt: {msg}",
			status_title: "Status",
			last_pass: "Laatste ronde om {t}: {total} clients, {changed} hernoemd, {failed} mislukt",
			next_pass: "Volgende ronde om {t}",
			no_pass: "Nog geen ronde",
			err_st_dns: "De DNS-server antwoordde niet",
			err_st_source: "Geen naambron antwoordde",
			err_st_router: "De clientlijst van de router kon niet worden gelezen",
			need_dns: "Voer het IPv4-adres van je DNS-server in en pas toe. Start daarna een simulatie voordat je de dienst inschakelt.",
			advanced: "Geavanceerd",
			apply_renames: "Hernoemingen toepassen ({n})",
			minutes: "{n} min",
			every: "Interval tussen twee rondes",
			apply: "Toepassen",
			simulation: "Simulatie",
			sim_desc: "Toont de apparaten die hernoemd zouden worden, zonder iets te wijzigen.",
			run_sim: "Simulatie starten",
			sync_now: "Nu synchroniseren",
			device: "Apparaat",
			ip: "IP",
			current: "Huidige naam",
			dns_name: "DNS-naam",
			empty: "(leeg)",
			summary: "{total} clients, {named} benoemd via DNS, {changed} te hernoemen",
			no_result: "Geen resultaat",
			log: "Logboek",
			refresh: "Vernieuwen",
			log_empty: "Logboek leeg: de dienst schrijft alleen hernoemingen en fouten.",
			err_bad_ip: "Ongeldig IPv4-adres voor de DNS-server",
			err_bad_interval: "Ongeldig interval (minimaal 30 seconden)",
			err_bad_params: "Ontbrekende parameters",
			err_bad_job: "Onbekende taak",
			err_timeout: "Geen antwoord van de router na 2 minuten"
		},
		pl: {
			tips: "Nazwa każdego urządzenia na stronie Klienci pochodzi z odwrotnego DNS (PTR) Twojego serwera DNS. " +
				"Ręcznie ustawia się tylko ikonę: nazwa wpisana na stronie Klienci zostanie zastąpiona przy następnym przebiegu.",
			settings: "Ustawienia",
			service: "Usługa: {s}",
			disabled: "wyłączona",
			running: "aktywna, jeden przebieg co {n} s",
			stopped: "włączona, ale zatrzymana (zobacz dziennik)",
			dns: "Serwer DNS (IPv4)",
			interval: "Sekundy między przebiegami (minimum 30)",
			strip: "Krótka nazwa („nas” zamiast „nas.domena.lan”)",
			persist: "Zainstaluj ponownie po aktualizacji oprogramowania",
			persist_desc: "Aktualizacja oprogramowania usuwa pakiety zainstalowane ręcznie. Przy pierwszym uruchomieniu po niej ReverseSync pobiera swoją najnowszą wersję z GitHub i instaluje się ponownie. Ustawienia są zachowywane w każdym przypadku.",
			version: "Wersja {v}",
			update_available: "Dostępna jest wersja {v} (zainstalowana: {cur}).",
			update: "Aktualizuj",
			update_ok: "Aktualizacja zainstalowana: strona zostanie odświeżona.",
			update_failed: "Aktualizacja nie powiodła się: {msg}",
			status_title: "Stan",
			last_pass: "Ostatni przebieg o {t}: klienci: {total}, zmienione nazwy: {changed}, błędy: {failed}",
			next_pass: "Następny przebieg o {t}",
			no_pass: "Jeszcze nie było przebiegu",
			err_st_dns: "Serwer DNS nie odpowiedział",
			err_st_source: "Żadne źródło nazw nie odpowiedziało",
			err_st_router: "Nie udało się odczytać listy klientów routera",
			need_dns: "Wpisz adres IPv4 serwera DNS i zastosuj, a następnie uruchom symulację przed włączeniem usługi.",
			advanced: "Zaawansowane",
			apply_renames: "Zastosuj te zmiany nazw ({n})",
			minutes: "{n} min",
			every: "Odstęp między przebiegami",
			apply: "Zastosuj",
			simulation: "Symulacja",
			sim_desc: "Pokazuje urządzenia, których nazwy zostałyby zmienione, bez wprowadzania zmian.",
			run_sim: "Uruchom symulację",
			sync_now: "Synchronizuj teraz",
			device: "Urządzenie",
			ip: "IP",
			current: "Obecna nazwa",
			dns_name: "Nazwa DNS",
			empty: "(pusta)",
			summary: "Klienci: {total}, nazwanych przez DNS: {named}, do zmiany nazwy: {changed}",
			no_result: "Brak wyników",
			log: "Dziennik",
			refresh: "Odśwież",
			log_empty: "Dziennik pusty: usługa zapisuje tylko zmiany nazw i błędy.",
			err_bad_ip: "Nieprawidłowy adres IPv4 serwera DNS",
			err_bad_interval: "Nieprawidłowy odstęp (minimum 30 sekund)",
			err_bad_params: "Brak parametrów",
			err_bad_job: "Nieznane zadanie",
			err_timeout: "Brak odpowiedzi routera po 2 minutach"
		},
		hu: {
			tips: "A Kliensek oldal minden eszközének neve a DNS-kiszolgáló fordított DNS-éből (PTR) származik. " +
				"Kézzel csak az ikon állítható: a Kliensek oldalon beírt nevet a következő futás felülírja.",
			settings: "Beállítások",
			service: "Szolgáltatás: {s}",
			disabled: "kikapcsolva",
			running: "fut, {n} másodpercenként egy futás",
			stopped: "bekapcsolva, de leállt (lásd a naplót)",
			dns: "DNS-kiszolgáló (IPv4)",
			interval: "Két futás közötti másodpercek (legalább 30)",
			strip: "Rövid név („nas” a „nas.domain.lan” helyett)",
			persist: "Újratelepítés firmware-frissítés után",
			persist_desc: "A firmware-frissítés eltávolítja a kézzel telepített csomagokat. Az azt követő első indításkor a ReverseSync letölti legújabb kiadását a GitHubról, és újratelepíti magát. A beállítások mindenképp megmaradnak.",
			version: "Verzió: {v}",
			update_available: "Elérhető a(z) {v} verzió (telepítve: {cur}).",
			update: "Frissítés",
			update_ok: "A frissítés telepítve: az oldal újratöltődik.",
			update_failed: "A frissítés sikertelen: {msg}",
			status_title: "Állapot",
			last_pass: "Utolsó futás: {t} – {total} kliens, {changed} átnevezve, {failed} sikertelen",
			next_pass: "Következő futás: {t}",
			no_pass: "Még nem volt futás",
			err_st_dns: "A DNS-kiszolgáló nem válaszolt",
			err_st_source: "Egyik névforrás sem válaszolt",
			err_st_router: "A router klienslistája nem olvasható",
			need_dns: "Adja meg a DNS-kiszolgáló IPv4-címét, alkalmazza, majd futtasson szimulációt a szolgáltatás bekapcsolása előtt.",
			advanced: "Speciális",
			apply_renames: "Átnevezések alkalmazása ({n})",
			minutes: "{n} perc",
			every: "Két futás közötti időköz",
			apply: "Alkalmaz",
			simulation: "Szimuláció",
			sim_desc: "Megmutatja az átnevezendő eszközöket, anélkül hogy bármit módosítana.",
			run_sim: "Szimuláció indítása",
			sync_now: "Szinkronizálás most",
			device: "Eszköz",
			ip: "IP",
			current: "Jelenlegi név",
			dns_name: "DNS-név",
			empty: "(üres)",
			summary: "{total} kliens, {named} névvel a DNS-ből, {changed} átnevezendő",
			no_result: "Nincs eredmény",
			log: "Napló",
			refresh: "Frissítés",
			log_empty: "A napló üres: a szolgáltatás csak az átnevezéseket és a hibákat írja.",
			err_bad_ip: "Érvénytelen IPv4-cím a DNS-kiszolgálóhoz",
			err_bad_interval: "Érvénytelen időköz (legalább 30 másodperc)",
			err_bad_params: "Hiányzó paraméterek",
			err_bad_job: "Ismeretlen feladat",
			err_timeout: "Nincs válasz a routertől 2 perc után"
		},
		lt: {
			tips: "Kiekvieno įrenginio pavadinimas puslapyje „Klientai“ gaunamas iš jūsų DNS serverio atvirkštinio DNS (PTR). " +
				"Rankiniu būdu nustatoma tik piktograma: puslapyje „Klientai“ įvestas pavadinimas bus pakeistas kito praėjimo metu.",
			settings: "Nustatymai",
			service: "Paslauga: {s}",
			disabled: "išjungta",
			running: "veikia, praėjimas kas {n} s",
			stopped: "įjungta, bet sustabdyta (žr. žurnalą)",
			dns: "DNS serveris (IPv4)",
			interval: "Sekundės tarp praėjimų (ne mažiau kaip 30)",
			strip: "Trumpas pavadinimas („nas“ vietoj „nas.domain.lan“)",
			persist: "Iš naujo įdiegti po programinės įrangos atnaujinimo",
			persist_desc: "Programinės įrangos atnaujinimas pašalina rankiniu būdu įdiegtus paketus. Pirmą kartą paleidus po jo, ReverseSync atsisiunčia naujausią versiją iš GitHub ir įsidiegia iš naujo. Nustatymai bet kuriuo atveju išsaugomi.",
			version: "Versija {v}",
			update_available: "Yra versija {v} (įdiegta: {cur}).",
			update: "Atnaujinti",
			update_ok: "Atnaujinimas įdiegtas: puslapis įkeliamas iš naujo.",
			update_failed: "Atnaujinti nepavyko: {msg}",
			status_title: "Būsena",
			last_pass: "Paskutinis praėjimas {t}: klientų {total}, pervadinta {changed}, nepavyko {failed}",
			next_pass: "Kitas praėjimas {t}",
			no_pass: "Dar nebuvo praėjimo",
			err_st_dns: "DNS serveris neatsakė",
			err_st_source: "Neatsakė nė vienas pavadinimų šaltinis",
			err_st_router: "Nepavyko nuskaityti maršrutizatoriaus klientų sąrašo",
			need_dns: "Įveskite DNS serverio IPv4 adresą ir pritaikykite, tada prieš įjungdami paslaugą paleiskite modeliavimą.",
			advanced: "Išplėstiniai",
			apply_renames: "Taikyti šiuos pervadinimus ({n})",
			minutes: "{n} min.",
			every: "Intervalas tarp praėjimų",
			apply: "Taikyti",
			simulation: "Modeliavimas",
			sim_desc: "Rodo įrenginius, kurie būtų pervadinti, nieko nekeičiant.",
			run_sim: "Paleisti modeliavimą",
			sync_now: "Sinchronizuoti dabar",
			device: "Įrenginys",
			ip: "IP",
			current: "Dabartinis pavadinimas",
			dns_name: "DNS pavadinimas",
			empty: "(tuščia)",
			summary: "Klientų: {total}, pavadintų pagal DNS: {named}, pervadintinų: {changed}",
			no_result: "Rezultatų nėra",
			log: "Žurnalas",
			refresh: "Atnaujinti",
			log_empty: "Žurnalas tuščias: paslauga rašo tik pervadinimus ir klaidas.",
			err_bad_ip: "Netinkamas DNS serverio IPv4 adresas",
			err_bad_interval: "Netinkamas intervalas (ne mažiau kaip 30 sekundžių)",
			err_bad_params: "Trūksta parametrų",
			err_bad_job: "Nežinoma užduotis",
			err_timeout: "Maršrutizatorius neatsakė per 2 minutes"
		},
		ga: {
			tips: "Tagann ainm gach gléis ar an leathanach Cliaint ó DNS droim ar ais (PTR) do fhreastalaí DNS. " +
				"Ní shocraítear de láimh ach an deilbhín: cuirtear ainm eile in áit ainm a chlóscríobhtar ar an leathanach Cliaint ag an gcéad phas eile.",
			settings: "Socruithe",
			service: "Seirbhís: {s}",
			disabled: "díchumasaithe",
			running: "ag rith, pas amháin gach {n} s",
			stopped: "cumasaithe ach stoptha (féach an loga)",
			dns: "Freastalaí DNS (IPv4)",
			interval: "Soicindí idir dhá phas (30 ar a laghad)",
			strip: "Ainm gearr (“nas” in ionad “nas.domain.lan”)",
			persist: "Athshuiteáil tar éis uasghrádú dochtearraí",
			persist_desc: "Baintear pacáistí a suiteáladh de láimh le huasghrádú dochtearraí. Ag an gcéad tosú ina dhiaidh, íoslódálann ReverseSync an leagan is déanaí ó GitHub agus athshuiteálann sé é féin. Coinnítear na socruithe i gcónaí.",
			version: "Leagan {v}",
			update_available: "Tá leagan {v} ar fáil (suiteáilte: {cur}).",
			update: "Nuashonraigh",
			update_ok: "Nuashonrú suiteáilte: athlódálfar an leathanach.",
			update_failed: "Theip ar an nuashonrú: {msg}",
			status_title: "Stádas",
			last_pass: "An pas deireanach ag {t}: {total} cliant, {changed} athainmnithe, {failed} teipthe",
			next_pass: "An chéad phas eile ag {t}",
			no_pass: "Gan aon phas fós",
			err_st_dns: "Níor fhreagair an freastalaí DNS",
			err_st_source: "Níor fhreagair aon fhoinse ainmneacha",
			err_st_router: "Níorbh fhéidir liosta cliant an ródaire a léamh",
			need_dns: "Iontráil seoladh IPv4 do fhreastalaí DNS agus cuir i bhfeidhm é, ansin rith ionsamhlú sula gcasann tú an tseirbhís air.",
			advanced: "Ardleibhéal",
			apply_renames: "Cuir na hathainmnithe i bhfeidhm ({n})",
			minutes: "{n} nóim.",
			every: "Eatramh idir dhá phas",
			apply: "Cuir i bhfeidhm",
			simulation: "Ionsamhlú",
			sim_desc: "Taispeánann sé na gléasanna a d'athainmneofaí, gan aon rud a athrú.",
			run_sim: "Tosaigh an t-ionsamhlú",
			sync_now: "Sioncrónaigh anois",
			device: "Gléas",
			ip: "IP",
			current: "Ainm reatha",
			dns_name: "Ainm DNS",
			empty: "(folamh)",
			summary: "{total} cliant, {named} ainmnithe ag DNS, {changed} le hathainmniú",
			no_result: "Gan toradh",
			log: "Loga",
			refresh: "Athnuaigh",
			log_empty: "Loga folamh: ní scríobhann an tseirbhís ach athainmnithe agus earráidí.",
			err_bad_ip: "Seoladh IPv4 neamhbhailí don fhreastalaí DNS",
			err_bad_interval: "Eatramh neamhbhailí (30 soicind ar a laghad)",
			err_bad_params: "Paraiméadair ar iarraidh",
			err_bad_job: "Tasc anaithnid",
			err_timeout: "Gan freagra ón ródaire tar éis 2 nóiméad"
		},
		ru: {
			tips: "Имя каждого устройства на странице «Клиенты» берётся из обратного DNS (PTR) вашего DNS-сервера. " +
				"Вручную задаётся только значок: имя, введённое на странице «Клиенты», будет заменено при следующем проходе.",
			settings: "Настройки",
			service: "Служба: {s}",
			disabled: "отключена",
			running: "работает, проход каждые {n} с",
			stopped: "включена, но остановлена (см. журнал)",
			dns: "DNS-сервер (IPv4)",
			interval: "Секунды между проходами (не менее 30)",
			strip: "Короткое имя («nas» вместо «nas.domain.lan»)",
			persist: "Переустанавливать после обновления прошивки",
			persist_desc: "Обновление прошивки удаляет пакеты, установленные вручную. При первой загрузке после него ReverseSync скачивает свою последнюю версию с GitHub и переустанавливается. Настройки сохраняются в любом случае.",
			version: "Версия {v}",
			update_available: "Доступна версия {v} (установлена: {cur}).",
			update: "Обновить",
			update_ok: "Обновление установлено: страница перезагружается.",
			update_failed: "Ошибка обновления: {msg}",
			status_title: "Состояние",
			last_pass: "Последний проход в {t}: клиентов {total}, переименовано {changed}, ошибок {failed}",
			next_pass: "Следующий проход в {t}",
			no_pass: "Проходов ещё не было",
			err_st_dns: "DNS-сервер не ответил",
			err_st_source: "Ни один источник имён не ответил",
			err_st_router: "Не удалось прочитать список клиентов роутера",
			need_dns: "Введите IPv4-адрес вашего DNS-сервера и примените, затем запустите симуляцию перед включением службы.",
			advanced: "Дополнительно",
			apply_renames: "Применить переименования ({n})",
			minutes: "{n} мин",
			every: "Интервал между проходами",
			apply: "Применить",
			simulation: "Симуляция",
			sim_desc: "Показывает устройства, которые будут переименованы, ничего не изменяя.",
			run_sim: "Запустить симуляцию",
			sync_now: "Синхронизировать сейчас",
			device: "Устройство",
			ip: "IP",
			current: "Текущее имя",
			dns_name: "Имя в DNS",
			empty: "(пусто)",
			summary: "Клиентов: {total}, с именем из DNS: {named}, к переименованию: {changed}",
			no_result: "Нет результатов",
			log: "Журнал",
			refresh: "Обновить",
			log_empty: "Журнал пуст: служба записывает только переименования и ошибки.",
			err_bad_ip: "Неверный IPv4-адрес DNS-сервера",
			err_bad_interval: "Неверный интервал (не менее 30 секунд)",
			err_bad_params: "Отсутствуют параметры",
			err_bad_job: "Неизвестная задача",
			err_timeout: "Нет ответа от роутера в течение 2 минут"
		},
		uk: {
			tips: "Ім'я кожного пристрою на сторінці «Клієнти» береться зі зворотного DNS (PTR) вашого DNS-сервера. " +
				"Вручну задається лише значок: ім'я, введене на сторінці «Клієнти», буде замінено під час наступного проходу.",
			settings: "Налаштування",
			service: "Служба: {s}",
			disabled: "вимкнена",
			running: "працює, прохід кожні {n} с",
			stopped: "увімкнена, але зупинена (див. журнал)",
			dns: "DNS-сервер (IPv4)",
			interval: "Секунди між проходами (щонайменше 30)",
			strip: "Коротке ім'я («nas» замість «nas.domain.lan»)",
			persist: "Перевстановлювати після оновлення прошивки",
			persist_desc: "Оновлення прошивки видаляє пакети, встановлені вручну. Під час першого запуску після нього ReverseSync завантажує свою останню версію з GitHub і перевстановлюється. Налаштування зберігаються в будь-якому разі.",
			version: "Версія {v}",
			update_available: "Доступна версія {v} (встановлено: {cur}).",
			update: "Оновити",
			update_ok: "Оновлення встановлено: сторінка перезавантажується.",
			update_failed: "Помилка оновлення: {msg}",
			status_title: "Стан",
			last_pass: "Останній прохід о {t}: клієнтів {total}, перейменовано {changed}, помилок {failed}",
			next_pass: "Наступний прохід о {t}",
			no_pass: "Проходів ще не було",
			err_st_dns: "DNS-сервер не відповів",
			err_st_source: "Жодне джерело імен не відповіло",
			err_st_router: "Не вдалося прочитати список клієнтів роутера",
			need_dns: "Введіть IPv4-адресу вашого DNS-сервера й застосуйте, потім запустіть симуляцію перед увімкненням служби.",
			advanced: "Додатково",
			apply_renames: "Застосувати перейменування ({n})",
			minutes: "{n} хв",
			every: "Інтервал між проходами",
			apply: "Застосувати",
			simulation: "Симуляція",
			sim_desc: "Показує пристрої, які буде перейменовано, нічого не змінюючи.",
			run_sim: "Запустити симуляцію",
			sync_now: "Синхронізувати зараз",
			device: "Пристрій",
			ip: "IP",
			current: "Поточне ім'я",
			dns_name: "Ім'я в DNS",
			empty: "(порожньо)",
			summary: "Клієнтів: {total}, з іменем з DNS: {named}, до перейменування: {changed}",
			no_result: "Немає результатів",
			log: "Журнал",
			refresh: "Оновити",
			log_empty: "Журнал порожній: служба записує лише перейменування та помилки.",
			err_bad_ip: "Неправильна IPv4-адреса DNS-сервера",
			err_bad_interval: "Неправильний інтервал (щонайменше 30 секунд)",
			err_bad_params: "Бракує параметрів",
			err_bad_job: "Невідоме завдання",
			err_timeout: "Немає відповіді від роутера протягом 2 хвилин"
		},
		tr: {
			tips: "İstemciler sayfasındaki her cihazın adı DNS sunucunuzun ters DNS (PTR) kaydından gelir. " +
				"Yalnızca simge elle ayarlanır: İstemciler sayfasında girilen bir ad bir sonraki geçişte değiştirilir.",
			settings: "Ayarlar",
			service: "Hizmet: {s}",
			disabled: "devre dışı",
			running: "çalışıyor, her {n} sn'de bir geçiş",
			stopped: "etkin ama durdurulmuş (günlüğe bakın)",
			dns: "DNS sunucusu (IPv4)",
			interval: "İki geçiş arasındaki saniye (en az 30)",
			strip: "Kısa ad (“nas.domain.lan” yerine “nas”)",
			persist: "Donanım yazılımı güncellemesinden sonra yeniden yükle",
			persist_desc: "Donanım yazılımı güncellemesi elle yüklenen paketleri kaldırır. Sonraki ilk açılışta ReverseSync en son sürümünü GitHub'dan indirip kendini yeniden yükler. Ayarlar her durumda korunur.",
			version: "Sürüm {v}",
			update_available: "{v} sürümü kullanılabilir (yüklü: {cur}).",
			update: "Güncelle",
			update_ok: "Güncelleme yüklendi: sayfa yeniden yükleniyor.",
			update_failed: "Güncelleme başarısız: {msg}",
			status_title: "Durum",
			last_pass: "Son geçiş {t}: {total} istemci, {changed} yeniden adlandırıldı, {failed} başarısız",
			next_pass: "Sonraki geçiş {t}",
			no_pass: "Henüz geçiş yok",
			err_st_dns: "DNS sunucusu yanıt vermedi",
			err_st_source: "Hiçbir ad kaynağı yanıt vermedi",
			err_st_router: "Yönlendiricinin istemci listesi okunamadı",
			need_dns: "DNS sunucunuzun IPv4 adresini girip uygulayın, ardından hizmeti açmadan önce bir simülasyon çalıştırın.",
			advanced: "Gelişmiş",
			apply_renames: "Yeniden adlandırmaları uygula ({n})",
			minutes: "{n} dk",
			every: "İki geçiş arasındaki süre",
			apply: "Uygula",
			simulation: "Simülasyon",
			sim_desc: "Hiçbir şeyi değiştirmeden yeniden adlandırılacak cihazları gösterir.",
			run_sim: "Simülasyonu başlat",
			sync_now: "Şimdi eşitle",
			device: "Cihaz",
			ip: "IP",
			current: "Mevcut ad",
			dns_name: "DNS adı",
			empty: "(boş)",
			summary: "{total} istemci, {named} tanesi DNS'ten adlandırıldı, {changed} tanesi yeniden adlandırılacak",
			no_result: "Sonuç yok",
			log: "Günlük",
			refresh: "Yenile",
			log_empty: "Günlük boş: hizmet yalnızca yeniden adlandırmaları ve hataları yazar.",
			err_bad_ip: "DNS sunucusunun IPv4 adresi geçersiz",
			err_bad_interval: "Geçersiz aralık (en az 30 saniye)",
			err_bad_params: "Eksik parametreler",
			err_bad_job: "Bilinmeyen görev",
			err_timeout: "2 dakika boyunca yönlendiriciden yanıt gelmedi"
		},
		ja: {
			tips: "クライアントページの各デバイス名は、DNS サーバーの逆引き DNS（PTR）から取得されます。" +
				"手動で設定するのはアイコンだけです。クライアントページで入力した名前は次回の実行時に置き換えられます。",
			settings: "設定",
			service: "サービス：{s}",
			disabled: "無効",
			running: "実行中、{n} 秒ごとに実行",
			stopped: "有効ですが停止しています（ログを参照）",
			dns: "DNS サーバー（IPv4）",
			interval: "実行間隔の秒数（最小 30）",
			strip: "短い名前（「nas.domain.lan」ではなく「nas」）",
			persist: "ファームウェア更新後に再インストール",
			persist_desc: "ファームウェアを更新すると、手動でインストールしたパッケージは削除されます。更新後の最初の起動時に、ReverseSync は GitHub から最新リリースをダウンロードして再インストールされます。設定はどちらの場合も保持されます。",
			version: "バージョン {v}",
			update_available: "バージョン {v} が利用可能です（インストール済み：{cur}）。",
			update: "更新",
			update_ok: "更新をインストールしました。ページを再読み込みします。",
			update_failed: "更新に失敗しました：{msg}",
			status_title: "状態",
			last_pass: "前回の実行 {t}：クライアント {total} 台、名前変更 {changed} 台、失敗 {failed} 台",
			next_pass: "次回の実行 {t}",
			no_pass: "まだ実行されていません",
			err_st_dns: "DNS サーバーが応答しませんでした",
			err_st_source: "名前の取得元が応答しませんでした",
			err_st_router: "ルーターのクライアント一覧を読み取れませんでした",
			need_dns: "DNS サーバーの IPv4 アドレスを入力して適用し、サービスを有効にする前にシミュレーションを実行してください。",
			advanced: "詳細設定",
			apply_renames: "名前の変更を適用（{n} 件）",
			minutes: "{n} 分",
			every: "実行間隔",
			apply: "適用",
			simulation: "シミュレーション",
			sim_desc: "何も変更せずに、名前が変更されるデバイスを表示します。",
			run_sim: "シミュレーションを実行",
			sync_now: "今すぐ同期",
			device: "デバイス",
			ip: "IP",
			current: "現在の名前",
			dns_name: "DNS 名",
			empty: "（空）",
			summary: "クライアント {total} 台、DNS で命名済み {named} 台、変更予定 {changed} 台",
			no_result: "結果なし",
			log: "ログ",
			refresh: "更新",
			log_empty: "ログは空です。サービスは名前の変更とエラーのみを記録します。",
			err_bad_ip: "DNS サーバーの IPv4 アドレスが無効です",
			err_bad_interval: "間隔が無効です（最小 30 秒）",
			err_bad_params: "パラメーターがありません",
			err_bad_job: "不明なタスクです",
			err_timeout: "2 分経ってもルーターから応答がありません"
		},
		ko: {
			tips: "클라이언트 페이지의 각 장치 이름은 DNS 서버의 역방향 DNS(PTR)에서 가져옵니다. " +
				"직접 설정하는 것은 아이콘뿐입니다. 클라이언트 페이지에서 입력한 이름은 다음 실행 때 바뀝니다.",
			settings: "설정",
			service: "서비스: {s}",
			disabled: "비활성화됨",
			running: "실행 중, {n}초마다 실행",
			stopped: "활성화되었지만 중지됨(로그 참조)",
			dns: "DNS 서버(IPv4)",
			interval: "실행 간격(초, 최소 30)",
			strip: "짧은 이름(“nas.domain.lan” 대신 “nas”)",
			persist: "펌웨어 업데이트 후 다시 설치",
			persist_desc: "펌웨어 업데이트는 직접 설치한 패키지를 제거합니다. 업데이트 후 처음 부팅할 때 ReverseSync가 GitHub에서 최신 릴리스를 내려받아 다시 설치됩니다. 설정은 어느 경우에도 유지됩니다.",
			version: "버전 {v}",
			update_available: "버전 {v}을(를) 사용할 수 있습니다(설치됨: {cur}).",
			update: "업데이트",
			update_ok: "업데이트를 설치했습니다. 페이지를 다시 불러옵니다.",
			update_failed: "업데이트 실패: {msg}",
			status_title: "상태",
			last_pass: "마지막 실행 {t}: 클라이언트 {total}개, 이름 변경 {changed}개, 실패 {failed}개",
			next_pass: "다음 실행 {t}",
			no_pass: "아직 실행되지 않음",
			err_st_dns: "DNS 서버가 응답하지 않았습니다",
			err_st_source: "이름 소스가 응답하지 않았습니다",
			err_st_router: "라우터의 클라이언트 목록을 읽을 수 없습니다",
			need_dns: "DNS 서버의 IPv4 주소를 입력하고 적용한 다음, 서비스를 켜기 전에 시뮬레이션을 실행하세요.",
			advanced: "고급",
			apply_renames: "이름 변경 적용({n}개)",
			minutes: "{n}분",
			every: "실행 간격",
			apply: "적용",
			simulation: "시뮬레이션",
			sim_desc: "아무것도 변경하지 않고 이름이 바뀔 장치를 보여 줍니다.",
			run_sim: "시뮬레이션 실행",
			sync_now: "지금 동기화",
			device: "장치",
			ip: "IP",
			current: "현재 이름",
			dns_name: "DNS 이름",
			empty: "(비어 있음)",
			summary: "클라이언트 {total}개, DNS에서 이름 지정 {named}개, 변경 예정 {changed}개",
			no_result: "결과 없음",
			log: "로그",
			refresh: "새로 고침",
			log_empty: "로그가 비어 있습니다. 서비스는 이름 변경과 오류만 기록합니다.",
			err_bad_ip: "DNS 서버의 IPv4 주소가 잘못되었습니다",
			err_bad_interval: "간격이 잘못되었습니다(최소 30초)",
			err_bad_params: "매개변수가 없습니다",
			err_bad_job: "알 수 없는 작업입니다",
			err_timeout: "2분 동안 라우터에서 응답이 없습니다"
		},
		"zh-cn": {
			tips: "“客户端”页面中每台设备的名称来自 DNS 服务器的反向 DNS（PTR）。" +
				"只有图标需要手动设置：在“客户端”页面输入的名称会在下一次运行时被替换。",
			settings: "设置",
			service: "服务：{s}",
			disabled: "已禁用",
			running: "运行中，每 {n} 秒运行一次",
			stopped: "已启用但已停止（请查看日志）",
			dns: "DNS 服务器（IPv4）",
			interval: "两次运行的间隔秒数（最少 30）",
			strip: "短名称（“nas”而不是“nas.domain.lan”）",
			persist: "固件升级后重新安装",
			persist_desc: "固件升级会删除手动安装的软件包。升级后首次启动时，ReverseSync 会从 GitHub 下载最新版本并重新安装。设置在任何情况下都会保留。",
			version: "版本 {v}",
			update_available: "有新版本 {v} 可用（已安装：{cur}）。",
			update: "更新",
			update_ok: "更新已安装：页面将重新加载。",
			update_failed: "更新失败：{msg}",
			status_title: "状态",
			last_pass: "上次运行 {t}：{total} 个客户端，{changed} 个已重命名，{failed} 个失败",
			next_pass: "下次运行 {t}",
			no_pass: "尚未运行",
			err_st_dns: "DNS 服务器无响应",
			err_st_source: "没有名称来源响应",
			err_st_router: "无法读取路由器的客户端列表",
			need_dns: "请输入 DNS 服务器的 IPv4 地址并应用，然后在启用服务前运行一次模拟。",
			advanced: "高级",
			apply_renames: "应用重命名（{n} 项）",
			minutes: "{n} 分钟",
			every: "运行间隔",
			apply: "应用",
			simulation: "模拟",
			sim_desc: "显示将被重命名的设备，不做任何更改。",
			run_sim: "开始模拟",
			sync_now: "立即同步",
			device: "设备",
			ip: "IP",
			current: "当前名称",
			dns_name: "DNS 名称",
			empty: "（空）",
			summary: "{total} 个客户端，{named} 个由 DNS 命名，{changed} 个待重命名",
			no_result: "无结果",
			log: "日志",
			refresh: "刷新",
			log_empty: "日志为空：服务只记录重命名和错误。",
			err_bad_ip: "DNS 服务器的 IPv4 地址无效",
			err_bad_interval: "间隔无效（最少 30 秒）",
			err_bad_params: "缺少参数",
			err_bad_job: "未知任务",
			err_timeout: "2 分钟内路由器无响应"
		},
		"zh-tw": {
			tips: "「用戶端」頁面中每台裝置的名稱來自 DNS 伺服器的反向 DNS（PTR）。" +
				"只有圖示需要手動設定：在「用戶端」頁面輸入的名稱會在下一次執行時被取代。",
			settings: "設定",
			service: "服務：{s}",
			disabled: "已停用",
			running: "執行中，每 {n} 秒執行一次",
			stopped: "已啟用但已停止（請查看日誌）",
			dns: "DNS 伺服器（IPv4）",
			interval: "兩次執行的間隔秒數（最少 30）",
			strip: "短名稱（「nas」而非「nas.domain.lan」）",
			persist: "韌體更新後重新安裝",
			persist_desc: "韌體更新會移除手動安裝的套件。更新後首次開機時，ReverseSync 會從 GitHub 下載最新版本並重新安裝。設定在任何情況下都會保留。",
			version: "版本 {v}",
			update_available: "有新版本 {v} 可用（已安裝：{cur}）。",
			update: "更新",
			update_ok: "更新已安裝：頁面將重新載入。",
			update_failed: "更新失敗：{msg}",
			status_title: "狀態",
			last_pass: "上次執行 {t}：{total} 個用戶端，{changed} 個已重新命名，{failed} 個失敗",
			next_pass: "下次執行 {t}",
			no_pass: "尚未執行",
			err_st_dns: "DNS 伺服器無回應",
			err_st_source: "沒有名稱來源回應",
			err_st_router: "無法讀取路由器的用戶端清單",
			need_dns: "請輸入 DNS 伺服器的 IPv4 位址並套用，然後在啟用服務前執行一次模擬。",
			advanced: "進階",
			apply_renames: "套用重新命名（{n} 項）",
			minutes: "{n} 分鐘",
			every: "執行間隔",
			apply: "套用",
			simulation: "模擬",
			sim_desc: "顯示將被重新命名的裝置，不做任何變更。",
			run_sim: "開始模擬",
			sync_now: "立即同步",
			device: "裝置",
			ip: "IP",
			current: "目前名稱",
			dns_name: "DNS 名稱",
			empty: "（空）",
			summary: "{total} 個用戶端，{named} 個由 DNS 命名，{changed} 個待重新命名",
			no_result: "無結果",
			log: "日誌",
			refresh: "重新整理",
			log_empty: "日誌為空：服務只記錄重新命名和錯誤。",
			err_bad_ip: "DNS 伺服器的 IPv4 位址無效",
			err_bad_interval: "間隔無效（最少 30 秒）",
			err_bad_params: "缺少參數",
			err_bad_job: "未知工作",
			err_timeout: "2 分鐘內路由器無回應"
		}
	};

	TEXTS["zh-hk"] = TEXTS["zh-tw"];

	var css = {
		page: { paddingBottom: "20px" },
		card: { marginTop: "16px" },
		body: { padding: "4px 0" },
		row: { display: "flex", flexWrap: "wrap", gap: "0 16px" },
		field: { flex: "1 1 220px" },
		actions: { display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", marginTop: "12px" },
		table: { width: "100%", borderCollapse: "collapse", marginTop: "12px", fontSize: "13px" },
		th: { textAlign: "left", padding: "6px 8px", borderBottom: "1px solid var(--divider)" },
		td: { padding: "6px 8px", borderBottom: "1px solid var(--divider)", wordBreak: "break-all" },
		arrow: { padding: "6px 0", borderBottom: "1px solid var(--divider)", color: "var(--text-weak)" },
		muted: { color: "var(--text-weak)", marginTop: "12px" },
		hint: { color: "var(--text-weak)", fontSize: "12px", lineHeight: "1.5", marginTop: "4px" },
		state: { display: "flex", alignItems: "center", gap: "8px", fontWeight: "500" },
		line: { marginTop: "6px" },
		error: { marginTop: "6px", color: "var(--error, #f56c6c)" },
		toggle: {
			display: "inline-block", marginTop: "4px", cursor: "pointer", userSelect: "none",
			color: "var(--primary, #409eff)"
		},
		update: {
			display: "flex", alignItems: "center", flexWrap: "wrap", gap: "12px", marginTop: "16px",
			padding: "12px 16px", borderRadius: "4px",
			background: "var(--background-weak, rgba(127,127,127,.08))"
		},
		updateText: { flex: "1 1 240px" },
		logBox: {
			marginTop: "12px", padding: "6px 10px", maxHeight: "320px", overflow: "auto",
			background: "var(--background-weak, rgba(127,127,127,.08))", borderRadius: "4px"
		},
		logTable: { borderCollapse: "collapse", fontSize: "12px", lineHeight: "1.6", fontFamily: "monospace" },
		logTime: { padding: "0 12px 0 0", whiteSpace: "nowrap", verticalAlign: "top", color: "var(--text-weak)" },
		logMsg: { padding: 0, wordBreak: "break-all" },
		pre: {
			marginTop: "12px", padding: "10px", maxHeight: "320px", overflow: "auto",
			fontSize: "12px", lineHeight: "1.5", whiteSpace: "pre-wrap", wordBreak: "break-all",
			background: "var(--background-weak, rgba(127,127,127,.08))", borderRadius: "4px"
		}
	};

	function dot(color) {
		return { width: "8px", height: "8px", borderRadius: "50%", flex: "none", background: color };
	}
	var GREEN = "var(--success, #00b578)", RED = "var(--error, #f56c6c)", GREY = "var(--text-weak, #999)";

	// Choices for the interval (seconds); another value set by hand is kept
	var INTERVALS = [60, 300, 900, 1800, 3600];
	// Line of "logread": "Sat Dec 19 08:10:02 2026 user.notice reversesync: text"
	var LOGLINE = /^\w{3} (\w{3}) +(\d+) (\d\d:\d\d):\d\d \d{4} [\w.]+ reversesync(?:\[\d+\])?: (.*)$/;
	var STATUS_ERRORS = { dns: "err_st_dns", source: "err_st_source", router: "err_st_router" };

	function copyForm(f) {
		return { dns_server: f.dns_server, interval: String(f.interval), strip_domain: f.strip_domain, persist: f.persist };
	}

	return {
		name: "ReverseSync",
		data: function () {
			return {
				loaded: false,
				busy: "",
				running: false,
				enabled: false,
				form: { dns_server: "", interval: "300", strip_domain: true, persist: true },
				// Settings as saved on the router: Apply is active only when
				// the form differs
				saved: { dns_server: "", interval: "300", strip_domain: true, persist: true },
				advanced: false,
				checked: false,
				renames: [],
				other: [],
				summary: null,
				log: "",
				status: {},
				version: "",
				latest: "",
				updatable: false,
				timer: null
			};
		},
		created: function () {
			var vm = this;
			vm.load();
			vm.loadStatus();
			vm.loadLog();
			vm.checkUpdate();
			// State and log follow the service while the page is open
			vm.timer = setInterval(function () {
				if (vm.busy) return;
				vm.loadStatus();
				vm.loadLog();
			}, 30000);
		},
		beforeDestroy: function () {
			clearInterval(this.timer);
		},
		methods: {
			lang: function () {
				return String((this.$i18n && this.$i18n.locale) || "en").toLowerCase();
			},
			// tr("running", { n: 300 }): text in the panel's language
			tr: function (key, vars) {
				// full code first (zh-cn, zh-tw), then the language alone
				var lang = this.lang();
				var table = TEXTS[lang] || TEXTS[lang.split("-")[0]] || TEXTS.en;
				var s = table[key] !== undefined ? table[key] : TEXTS.en[key];
				return String(s).replace(/\{(\w+)\}/g, function (all, k) {
					return vars && vars[k] !== undefined ? vars[k] : all;
				});
			},
			// Router time (seconds since 1970) shown in the browser's time zone;
			// the date is added when it is not today
			clock: function (t) {
				var d = new Date(t * 1000), now = new Date(), opts = { hour: "2-digit", minute: "2-digit" };
				if (d.toDateString() !== now.toDateString()) {
					opts.month = "short";
					opts.day = "numeric";
				}
				try {
					return d.toLocaleString(this.lang(), opts);
				} catch (e) {
					return d.toLocaleString(undefined, opts);
				}
			},
			dirty: function () {
				var a = this.form, b = this.saved;
				return a.dns_server.trim() !== b.dns_server || String(a.interval) !== String(b.interval) ||
					a.strip_domain !== b.strip_domain || a.persist !== b.persist;
			},
			fail: function (e) {
				if (!e || !(e.err_id || e.err_msg)) return;
				this.$message.error(e.err_id ? this.tr("err_" + e.err_id) : e.err_msg);
			},
			load: function () {
				var vm = this;
				return rpc("get_config").then(function (r) {
					vm.enabled = !!r.enabled;
					vm.running = !!r.running;
					vm.form.dns_server = r.dns_server || "";
					vm.form.interval = String(r.interval || 300);
					vm.form.strip_domain = r.strip_domain !== false;
					vm.form.persist = r.persist !== false;
					vm.saved = copyForm(vm.form);
				}).catch(function () {}).then(function () {
					vm.loaded = true;
				});
			},
			loadStatus: function () {
				var vm = this;
				return rpc("get_status").then(function (r) {
					vm.status = r || {};
					vm.running = !!(r && r.running);
				}).catch(function () {});
			},
			loadLog: function () {
				var vm = this;
				rpc("get_log").then(function (r) {
					vm.log = (r && r.log) || "";
				}).catch(function () {});
			},
			save: function (params, what) {
				var vm = this;
				vm.busy = what;
				return rpc("set_config", params).then(function (r) {
					if (r && (r.err_id || r.err_msg)) {
						vm.fail(r);
						return;
					}
					vm.$message.success(vm.$t("msg.success"));
					return vm.load().then(function () {
						// The service restarts: its first pass takes a moment
						setTimeout(function () { vm.loadStatus(); vm.loadLog(); }, 3000);
					});
				}).catch(function () {}).then(function () {
					vm.busy = "";
				});
			},
			toggle: function (v) {
				if (this.busy || v === this.enabled) return;
				this.save({ enabled: v }, "toggle");
			},
			apply: function () {
				this.save({
					dns_server: this.form.dns_server.trim(),
					interval: Number(this.form.interval),
					strip_domain: this.form.strip_domain,
					persist: this.form.persist
				}, "apply");
			},
			// Background job on the router: start, then get_result every
			// 1.5 s until it ends (2 minutes at most).
			runJob: function (job) {
				var vm = this, tries = 0;
				vm.busy = job;
				return rpc("start", { job: job }).then(function (r) {
					if (r && (r.err_id || r.err_msg)) throw r;
					return new Promise(function (resolve, reject) {
						(function poll() {
							setTimeout(function () {
								rpc("get_result", { job: job }).then(function (res) {
									if (res && res.done) resolve(res.output || "");
									else if (++tries >= 80) reject({ err_id: "timeout" });
									else poll();
								}).catch(reject);
							}, 1500);
						})();
					});
				}).catch(function (e) {
					vm.fail(e);
					return null;
				}).then(function (output) {
					vm.busy = "";
					return output;
				});
			},
			check: function () {
				var vm = this;
				vm.runJob("check").then(function (output) {
					if (output === null) return;
					var renames = [], other = [], summary = null;
					output.split("\n").forEach(function (line) {
						var m = RENAME.exec(line), s = SUMMARY.exec(line);
						if (m) renames.push({ mac: m[1], ip: m[2], from: m[3], to: m[4] });
						else if (s) summary = { total: s[1], named: s[2], changed: s[3] };
						else if (line.trim()) other.push(line.trim());
					});
					vm.renames = renames;
					vm.other = other;
					vm.summary = summary;
					vm.checked = true;
				});
			},
			syncNow: function () {
				var vm = this;
				vm.runJob("sync").then(function (output) {
					if (output === null) return;
					vm.checked = false;
					vm.$message.success(vm.$t("msg.success"));
					vm.loadStatus();
					vm.loadLog();
				});
			},
			// Latest stable release on GitHub, compared on the router
			checkUpdate: function () {
				var vm = this;
				rpc("check_update").then(function (r) {
					vm.version = (r && r.installed) || "";
					vm.latest = (r && r.latest) || "";
					vm.updatable = !!(r && r.update);
				}).catch(function () {});
			},
			// The install may restart the admin panel's server (2-3 s): the
			// requests that fail meanwhile are ignored. 5 minutes at most.
			update: function () {
				var vm = this, tries = 0;
				vm.busy = "update";
				function done(msg, ok) {
					vm.busy = "";
					if (ok) {
						vm.$message.success(vm.tr("update_ok"));
						setTimeout(function () { window.location.reload(); }, 2000);
					} else {
						vm.$message.error(vm.tr("update_failed", { msg: msg }));
					}
				}
				rpc("update").then(function (r) {
					if (r && (r.err_id || r.err_msg)) throw r;
					(function poll() {
						setTimeout(function () {
							rpc("get_result", { job: "update" }, 10000).then(function (res) {
								if (res && res.done) {
									var lines = String(res.output || "").trim().split("\n");
									var last = lines[lines.length - 1];
									done(last, last === "ok");
								} else if (++tries >= 150) done(vm.tr("err_timeout"), false);
								else poll();
							}).catch(function () {
								if (++tries >= 150) done(vm.tr("err_timeout"), false);
								else poll();
							});
						}, 2000);
					})();
				}).catch(function (e) {
					vm.busy = "";
					vm.fail(e);
				});
			},
			// Newest first; date and time kept, the rest of the syslog prefix
			// dropped
			logLines: function () {
				return this.log.split("\n").filter(function (l) { return l.trim(); }).reverse().map(function (l) {
					var m = LOGLINE.exec(l);
					return m ? { t: m[1] + " " + m[2] + " " + m[3], msg: m[4] } : { t: "", msg: l };
				});
			}
		},
		render: function (h) {
			var vm = this, tr = vm.tr, st = vm.status || {};
			var hasDns = !!vm.saved.dns_server;

			function card(title, children) {
				return h("gl-card", { style: css.card, attrs: { title: title } },
					[h("div", { style: css.body }, children)]);
			}
			function button(label, what, handler, primary, disabled) {
				return h("gl-button", {
					attrs: { type: primary ? "primary" : "default", disabled: !!vm.busy || !!disabled, loading: vm.busy === what },
					on: { click: handler }
				}, [label]);
			}
			function field(label, input, hint) {
				return h("el-form-item", { style: css.field, attrs: { label: label } },
					hint ? [input, h("p", { style: css.hint }, [hint])] : [input]);
			}
			function input(key, placeholder) {
				return h("el-input", {
					props: { value: vm.form[key] },
					attrs: { placeholder: placeholder },
					on: { input: function (v) { vm.form[key] = v; } }
				});
			}
			function switcher(key) {
				return h("gl-switch", {
					attrs: { value: vm.form[key] },
					on: { change: function (v) { vm.form[key] = v; } }
				});
			}
			// List of intervals; a plain field if the panel has no el-select
			function intervalInput() {
				var comps = vm.$options.components || {};
				if (!comps.ElSelect && !comps["el-select"]) return input("interval", "300");
				var values = INTERVALS.slice(), cur = Number(vm.form.interval);
				if (cur && values.indexOf(cur) < 0) values.push(cur);
				values.sort(function (a, b) { return a - b; });
				return h("el-select", {
					props: { value: String(vm.form.interval) },
					on: { input: function (v) { vm.form.interval = v; }, change: function (v) { vm.form.interval = v; } }
				}, values.map(function (n) {
					var label = n % 60 === 0 ? tr("minutes", { n: n / 60 }) : n + " s";
					return h("el-option", { attrs: { value: String(n), label: label } });
				}));
			}

			// ---- Update available
			var update = vm.updatable ? h("div", { style: css.update }, [
				h("span", { style: css.updateText }, [tr("update_available", { v: vm.latest, cur: vm.version })]),
				button(tr("update"), "update", vm.update, true)
			]) : null;

			// ---- State of the service and of its last pass
			var color = !vm.enabled ? GREY : vm.running && !st.error ? GREEN : RED;
			var text = !vm.enabled ? tr("disabled")
				: vm.running ? tr("running", { n: vm.saved.interval })
				: tr("stopped");
			var lines = [h("div", { style: css.state }, [h("span", { style: dot(color) }), tr("service", { s: text })])];
			if (!hasDns) {
				lines.push(h("p", { style: css.line }, [tr("need_dns")]));
			} else {
				lines.push(h("p", { style: css.line }, [st.time ? tr("last_pass", {
					t: vm.clock(st.time), total: st.total || 0, changed: st.changed || 0, failed: st.failed || 0
				}) : tr("no_pass")]));
				if (st.error) lines.push(h("p", { style: css.error }, [tr(STATUS_ERRORS[st.error] || "err_st_source")]));
				if (vm.enabled && vm.running && st.next) {
					lines.push(h("p", { style: css.line }, [tr("next_pass", { t: vm.clock(st.next) })]));
				}
			}
			lines.push(h("div", { style: css.actions }, [button(tr("sync_now"), "sync", vm.syncNow, false, !hasDns)]));
			if (vm.version) lines.push(h("p", { style: css.hint }, ["ReverseSync · " + tr("version", { v: vm.version })]));
			var state = card(tr("status_title"), lines);

			// ---- Settings: the essentials, then the rest folded
			var form = [
				h("div", { style: css.row }, [
					field(tr("dns"), input("dns_server", "192.168.1.2")),
					field(tr("strip"), switcher("strip_domain"))
				]),
				h("span", {
					style: css.toggle,
					on: { click: function () { vm.advanced = !vm.advanced; } }
				}, [(vm.advanced ? "▾ " : "▸ ") + tr("advanced")])
			];
			if (vm.advanced) {
				form.push(h("div", { style: css.row }, [
					field(tr("every"), intervalInput()),
					field(tr("persist"), switcher("persist"), tr("persist_desc"))
				]));
			}
			var settings = card(tr("settings"), [
				h("el-form", { attrs: { "label-position": "top" }, nativeOn: { submit: function (e) { e.preventDefault(); } } }, form),
				h("div", { style: css.actions }, [button(tr("apply"), "apply", vm.apply, true, !vm.dirty())])
			]);

			// ---- Simulation, and the renames it found
			var result = [];
			if (vm.checked) {
				if (vm.renames.length) {
					result.push(h("table", { style: css.table }, [
						h("thead", [h("tr", [
							h("th", { style: css.th }, ["MAC"]),
							h("th", { style: css.th }, [tr("ip")]),
							h("th", { style: css.th }, [tr("current")]),
							h("th", { style: css.arrow }, []),
							h("th", { style: css.th }, [tr("dns_name")])
						])]),
						h("tbody", vm.renames.map(function (r) {
							return h("tr", [
								h("td", { style: css.td }, [r.mac]),
								h("td", { style: css.td }, [r.ip]),
								h("td", { style: css.td }, [r.from || tr("empty")]),
								h("td", { style: css.arrow }, ["→"]),
								h("td", { style: css.td }, [r.to])
							]);
						}))
					]));
				}
				result.push(h("p", { style: css.muted }, [vm.summary ? tr("summary", vm.summary) : tr("no_result")]));
				if (vm.other.length) result.push(h("pre", { style: css.pre }, [vm.other.join("\n")]));
				if (vm.renames.length) {
					result.push(h("div", { style: css.actions }, [
						button(tr("apply_renames", { n: vm.renames.length }), "sync", vm.syncNow, true)
					]));
				}
			}
			var simulation = card(tr("simulation"), [
				h("p", { style: css.muted }, [tr("sim_desc")]),
				h("div", { style: css.actions }, [button(tr("run_sim"), "check", vm.check, !vm.checked, !hasDns)])
			].concat(result));

			// ---- Log, newest first
			var entries = vm.logLines();
			var journal = card(tr("log"), [
				h("div", { style: css.actions }, [button(tr("refresh"), "log", vm.loadLog, false)]),
				entries.length ? h("div", { style: css.logBox }, [h("table", { style: css.logTable }, [h("tbody", entries.map(function (e) {
					return h("tr", [h("td", { style: css.logTime }, [e.t]), h("td", { style: css.logMsg }, [e.msg])]);
				}))])]) : h("p", { style: css.muted }, [tr("log_empty")])
			]);

			return h("div", { style: css.page }, [
				h("gl-title", { attrs: { title: "ReverseSync" } }, vm.loaded ? [
					h("gl-switch", {
						attrs: { value: vm.enabled, disabled: !!vm.busy || (!vm.enabled && !hasDns) },
						on: { change: vm.toggle }
					})
				] : []),
				update,
				h("gl-tips", {
					attrs: { state: "info" },
					scopedSlots: { tips: function () { return [tr("tips")]; } }
				}),
				vm.loaded ? state : null,
				vm.loaded ? settings : null,
				simulation,
				journal
			]);
		}
	};
})();
