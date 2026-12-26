// Alle Knöpfe und Texte. Hier lassen sich die Witze ändern.
// name: Knopf, info: Zeile darunter, working: während der Arbeit,
// done: Bestätigung, after: Nachsatz, plural: "werden" statt "wird"
const GROUPS = [
  { title: "Für den Anfang", items: [
    { id: "cache", name: "Alter Zwischenspeicher", info: "412 MB", working: "Alte Zwischenablagen werden geleert …", done: "Zwischenspeicher gelöscht", after: "Platz für neuen Zwischenspeicher." },
    { id: "anrufe", name: "Anrufliste", info: "214 Einträge", working: "Anrufe werden aufgelegt …", done: "Anrufliste gelöscht", after: "Niemand hat angerufen." },
    { id: "fotos", name: "Unscharfe Fotos", info: "96 Stück", working: "Daumen im Bild wird erkannt …", done: "Unscharfe Fotos gelöscht", after: "Alles wieder scharf.", plural: true },
    { id: "ordner", name: "Leere Ordner", info: "0 KB", working: "Leere wird entleert …", done: "Leere Ordner gelöscht", after: "0 KB freigegeben.", plural: true },
  ] },
  { title: "Etwas gründlicher", items: [
    { id: "toene", name: "Alte Klingeltöne", info: "31 Stück, teils noch zu hören", working: "Letztes Klingeln verhallt …", done: "Klingeltöne gelöscht", after: "Hören Sie? Nichts.", plural: true },
    { id: "farben", name: "Farben", info: "16,7 Millionen", working: "Blau wird entfernt …", done: "Farben gelöscht", after: "Restfarben verblassen von selbst.", plural: true },
    { id: "abc", name: "Unbenutzte Buchstaben", info: "Q, X und Y", working: "Ypsilon leistet Widerstand …", done: "Buchstaben gelöscht", after: "Bitte vorerst kein Xylophon.", plural: true },
    { id: "uhr", name: "Uhrzeit", info: "zuletzt benutzt: gerade eben", working: "Sekunden werden einzeln entfernt …", done: "Uhrzeit gelöscht", after: "Sie haben jetzt Zeit." },
  ] },
  { title: "Verbindungen", items: [
    { id: "blue", name: "Bluetooth-Krümel", info: "7 g", working: "Krümel werden aufgesaugt …", done: "Bluetooth-Krümel gelöscht", after: "Bitte Gerät nicht schütteln.", plural: true },
    { id: "modem", name: "Modem", info: "1 Stück", working: "Lämpchen werden ausgeblasen …", done: "Modem gelöscht", after: "Das Kabel dürfen Sie behalten." },
    { id: "wlan", name: "WLAN vom Nachbarn", info: "2 Balken", working: "Nachbar wird nicht informiert …", done: "Nachbar-WLAN gelöscht", after: "Grüßen Sie ihn trotzdem." },
    { id: "internet", name: "Internet", info: "ganz", working: "Letzte Seite wird umgeblättert …", done: "Internet gelöscht", after: "1 Internet entfernt, keine Reste gefunden." },
  ] },
  { title: "Wenn schon, denn schon", items: [
    { id: "montag", name: "Montag", info: "wiederholt sich wöchentlich", working: "Wochenende wird verlängert …", done: "Montag gelöscht", after: "Dienstag wurde gewarnt." },
    { id: "schwer", name: "Schwerkraft", info: "9,81 m/s²", working: "Bitte festhalten …", done: "Schwerkraft gelöscht", after: "Telefon jetzt gut festhalten." },
    { id: "uni", name: "Rest vom Universum", info: "sehr groß", working: "Milchstraße wird abgewischt …", done: "Universum gelöscht", after: "Ihr Telefon ist nicht betroffen." },
    { id: "knopf", name: "Dieser Knopf", info: "1 Knopf", working: "Knopf sucht sich selbst …", done: "Knopf gelöscht", after: "Er hat nichts gespürt." },
  ] },
];
