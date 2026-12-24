/**
 * Courses de Noël : passerelle entre l'application et ce classeur.
 * 1. Exécuter une fois la fonction "installer" et noter la clé affichée dans le journal.
 * 2. Déployer > Nouveau déploiement > Application Web
 *    Exécuter en tant que : Moi    |    Qui a accès : Tout le monde
 * La clé reste dans les propriétés du script : ne pas l'écrire dans ce fichier.
 */
const ACHATS = 'Achats';
const REGLAGES = 'Réglages';

function installer() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('CLE')) props.setProperty('CLE', Utilities.getUuid().replace(/-/g, ''));
  preparer();
  console.log('Clé à saisir dans l’application : ' + props.getProperty('CLE'));
}

function preparer() {
  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  if (!classeur.getSheetByName(ACHATS)) {
    const f = classeur.insertSheet(ACHATS);
    f.getRange('A1:E1').setValues([['Catégorie', 'Produit', 'Quantité', 'Prix unitaire (€)', 'Total (€)']])
      .setFontWeight('bold').setBackground('#b3202e').setFontColor('#ffffff');
    f.setFrozenRows(1);
    f.setColumnWidth(2, 260);
  }
  if (!classeur.getSheetByName(REGLAGES)) {
    const r = classeur.insertSheet(REGLAGES);
    r.getRange('A1:A4').setValues([['Personnes'], ['Budget (€)'], ['Total (€)'], ['Par personne (€)']]).setFontWeight('bold');
    r.getRange('B1').setValue(6);
    r.getRange('B3').setFormula("=SUM(Achats!E2:E)");
    r.getRange('B4').setFormula("=B3/B1");
    r.setColumnWidth(1, 160);
  }
}

function lireDonnees() {
  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  const f = classeur.getSheetByName(ACHATS);
  const r = classeur.getSheetByName(REGLAGES);
  const nb = f.getLastRow() - 1;
  const lignes = nb > 0 ? f.getRange(2, 1, nb, 4).getValues() : [];
  const nombre = v => typeof v === 'number' ? v : null;
  const budget = nombre(r.getRange('B2').getValue());
  return {
    personnes: nombre(r.getRange('B1').getValue()) || 1,
    budget: budget === null ? null : Math.round(budget * 100),
    items: lignes.filter(l => String(l[1]).trim() !== '').map(l => ({
      cat: String(l[0]),
      nom: String(l[1]),
      qte: nombre(l[2]) || 1,
      prix: nombre(l[3]) === null ? null : Math.round(l[3] * 100)
    }))
  };
}

function ecrireDonnees(d) {
  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  const f = classeur.getSheetByName(ACHATS);
  const r = classeur.getSheetByName(REGLAGES);
  // L'apostrophe force du texte : un nom commençant par "=" ne devient pas une formule.
  const lignes = d.items.map(i => [
    "'" + String(i.cat), "'" + String(i.nom), Number(i.qte) || 1,
    i.prix === null ? '' : Number(i.prix) / 100
  ]);
  const anciennes = f.getLastRow() - 1;
  if (anciennes > 0) f.getRange(2, 1, anciennes, 5).clearContent();
  if (lignes.length) {
    f.getRange(2, 1, lignes.length, 4).setValues(lignes);
    // Aucune virgule dans la formule : elle reste valable avec un classeur réglé en français.
    f.getRange(2, 5, lignes.length, 1).setFormulasR1C1(lignes.map(l => [l[3] === '' ? '' : '=RC[-2]*RC[-1]']));
  }
  r.getRange('B1').setValue(Number(d.personnes) || 1);
  r.getRange('B2').setValue(d.budget ? d.budget / 100 : '');
}

// Empreinte du contenu : change aussi quand le classeur est modifié à la main.
function version(d) {
  return Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.MD5, JSON.stringify(d), Utilities.Charset.UTF_8));
}

function doPost(e) {
  const reponse = o => ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
  const verrou = LockService.getScriptLock();
  try {
    const q = JSON.parse(e.postData.contents);
    const cle = PropertiesService.getScriptProperties().getProperty('CLE');
    if (!cle || q.cle !== cle) return reponse({ ok: false, erreur: 'cle' });
    verrou.waitLock(20000);
    preparer();
    let donnees = lireDonnees();
    if (q.action === 'ecrire') {
      if (q.base !== version(donnees)) {
        return reponse({ ok: false, conflit: true, version: version(donnees), donnees: donnees });
      }
      ecrireDonnees(q.donnees);
      SpreadsheetApp.flush();
      donnees = lireDonnees();
    }
    return reponse({ ok: true, version: version(donnees), donnees: donnees });
  } catch (erreur) {
    return reponse({ ok: false, erreur: String(erreur) });
  } finally {
    verrou.releaseLock();
  }
}
