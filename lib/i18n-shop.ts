/**
 * Texts for the shopping list (recipe page button, header basket, list page).
 * Kept apart from lib/i18n.ts because these components run in the browser and need functions.
 */
import type { Locale } from "./i18n";
import type { Aisle } from "./shop";

export type ShopDict = {
  title: string;
  open: string;
  add: string;
  inList: string;
  panelHint: string;
  addedToast: (title: string) => string;
  removedToast: (title: string) => string;
  openList: string;
  undo: string;
  empty: string;
  left: (n: number) => string;
  allDone: string;
  basket: string;
  servings: (n: number) => string;
  fewer: string;
  more: string;
  removeRecipe: string;
  mine: string;
  addLabel: string;
  addPlaceholder: string;
  amountPlaceholder: string;
  addButton: string;
  aiTitle: string;
  aiPlaceholder: string;
  aiButton: string;
  aiWorking: string;
  aiDone: (n: number) => string;
  aiNothing: string;
  aiErrors: { limit: string; busy: string; failed: string; unavailable: string; network: string };
  aisles: Record<Aisle, string>;
  sorting: string;
  edit: string;
  save: string;
  cancel: string;
  remove: string;
  less: string;
  name: string;
  amount: string;
  from: (titles: string) => string;
  inBasket: (n: number) => string;
  clearChecked: string;
  copy: string;
  copied: string;
  share: string;
  shareTitle: string;
  print: string;
  clearAll: string;
  clearedToast: string;
  removedItem: (name: string) => string;
  changedItem: string;
};

const en: ShopDict = {
  title: "Shopping list",
  open: "Open shopping list",
  add: "Add to shopping list",
  inList: "On your shopping list",
  panelHint: "Tick what you already have and it stays off the list.",
  addedToast: (t) => `${t} is on your shopping list`,
  removedToast: (t) => `${t} was taken off your shopping list`,
  openList: "Open list",
  undo: "Undo",
  empty: "Your list is empty. Tap “Add to shopping list” on a recipe, or type what you need above.",
  left: (n) => (n === 1 ? "1 item left to buy" : `${n} items left to buy`),
  allDone: "Everything is in your basket.",
  basket: "Recipes on the list",
  servings: (n) => (n === 1 ? "1 serving" : `${n} servings`),
  fewer: "Fewer servings",
  more: "More servings",
  removeRecipe: "Remove",
  mine: "Your version",
  addLabel: "Add an item",
  addPlaceholder: "Add an item, e.g. milk",
  amountPlaceholder: "Amount",
  addButton: "Add",
  aiTitle: "Change the list with AI",
  aiPlaceholder: "e.g. I’m making tacos on Friday · no chilli · clear the list",
  aiButton: "Update",
  aiWorking: "Updating your list…",
  aiDone: (n) => (n === 1 ? "Done: 1 change." : `Done: ${n} changes.`),
  aiNothing: "Nothing to change. Try “add what I need for pancakes” or “remove the dairy”.",
  aiErrors: {
    limit: "You’ve used today’s AI list updates. Try again tomorrow.",
    busy: "Lots of people are cooking right now. Try again in a minute.",
    failed: "That didn’t work. Please try again.",
    unavailable: "The AI is not available right now.",
    network: "No connection. Check your internet and try again.",
  },
  aisles: {
    vegetables: "Vegetables & herbs",
    fruit: "Fruit",
    bakery: "Bread & bakery",
    meat: "Meat & fish",
    dairy: "Dairy & eggs",
    frozen: "Frozen",
    pantry: "Pantry",
    spices: "Spices & seasonings",
    drinks: "Drinks",
    other: "Other",
  },
  sorting: "Sorting into store sections…",
  edit: "Edit",
  save: "Save",
  cancel: "Cancel",
  remove: "Remove from list",
  less: "Less",
  name: "Item",
  amount: "Amount",
  from: (t) => `For ${t}`,
  inBasket: (n) => `In your basket (${n})`,
  clearChecked: "Clear ticked items",
  copy: "Copy list",
  copied: "Copied",
  share: "Share list",
  shareTitle: "My shopping list",
  print: "Print",
  clearAll: "Clear the list",
  clearedToast: "The list was cleared",
  removedItem: (n) => `${n} was removed`,
  changedItem: "changed",
};

const es: ShopDict = {
  title: "Lista de la compra",
  open: "Abrir la lista de la compra",
  add: "Añadir a la lista de la compra",
  inList: "En tu lista de la compra",
  panelHint: "Marca lo que ya tienes y no entrará en la lista.",
  addedToast: (t) => `${t} está en tu lista de la compra`,
  removedToast: (t) => `${t} se quitó de tu lista de la compra`,
  openList: "Abrir lista",
  undo: "Deshacer",
  empty: "Tu lista está vacía. Pulsa «Añadir a la lista de la compra» en una receta o escribe arriba lo que necesitas.",
  left: (n) => (n === 1 ? "Falta 1 producto" : `Faltan ${n} productos`),
  allDone: "Ya lo tienes todo en la cesta.",
  basket: "Recetas en la lista",
  servings: (n) => (n === 1 ? "1 ración" : `${n} raciones`),
  fewer: "Menos raciones",
  more: "Más raciones",
  removeRecipe: "Quitar",
  mine: "Tu versión",
  addLabel: "Añadir un producto",
  addPlaceholder: "Añade un producto, p. ej. leche",
  amountPlaceholder: "Cantidad",
  addButton: "Añadir",
  aiTitle: "Cambiar la lista con IA",
  aiPlaceholder: "p. ej. el viernes hago tacos · sin guindilla · vacía la lista",
  aiButton: "Actualizar",
  aiWorking: "Actualizando tu lista…",
  aiDone: (n) => (n === 1 ? "Hecho: 1 cambio." : `Hecho: ${n} cambios.`),
  aiNothing: "No hay nada que cambiar. Prueba «añade lo que necesito para tortitas» o «quita los lácteos».",
  aiErrors: {
    limit: "Ya has usado las actualizaciones con IA de hoy. Vuelve a intentarlo mañana.",
    busy: "Mucha gente está cocinando ahora. Inténtalo de nuevo en un minuto.",
    failed: "No ha funcionado. Inténtalo de nuevo.",
    unavailable: "La IA no está disponible ahora mismo.",
    network: "Sin conexión. Revisa internet e inténtalo de nuevo.",
  },
  aisles: {
    vegetables: "Verduras y hierbas",
    fruit: "Fruta",
    bakery: "Pan y bollería",
    meat: "Carne y pescado",
    dairy: "Lácteos y huevos",
    frozen: "Congelados",
    pantry: "Despensa",
    spices: "Especias y condimentos",
    drinks: "Bebidas",
    other: "Otros",
  },
  sorting: "Ordenando por secciones del súper…",
  edit: "Editar",
  save: "Guardar",
  cancel: "Cancelar",
  remove: "Quitar de la lista",
  less: "Menos",
  name: "Producto",
  amount: "Cantidad",
  from: (t) => `Para ${t}`,
  inBasket: (n) => `En la cesta (${n})`,
  clearChecked: "Quitar lo marcado",
  copy: "Copiar lista",
  copied: "Copiada",
  share: "Compartir lista",
  shareTitle: "Mi lista de la compra",
  print: "Imprimir",
  clearAll: "Vaciar la lista",
  clearedToast: "Se ha vaciado la lista",
  removedItem: (n) => `Se quitó ${n}`,
  changedItem: "cambiado",
};

const fr: ShopDict = {
  title: "Liste de courses",
  open: "Ouvrir la liste de courses",
  add: "Ajouter à la liste de courses",
  inList: "Dans votre liste de courses",
  panelHint: "Cochez ce que vous avez déjà : ça n’ira pas dans la liste.",
  addedToast: (t) => `${t} est dans votre liste de courses`,
  removedToast: (t) => `${t} a été retiré de votre liste de courses`,
  openList: "Ouvrir la liste",
  undo: "Annuler",
  empty: "Votre liste est vide. Touchez « Ajouter à la liste de courses » sur une recette, ou écrivez ce qu’il vous faut ci-dessus.",
  left: (n) => (n === 1 ? "Encore 1 article à acheter" : `Encore ${n} articles à acheter`),
  allDone: "Tout est dans votre panier.",
  basket: "Recettes dans la liste",
  servings: (n) => (n === 1 ? "1 portion" : `${n} portions`),
  fewer: "Moins de portions",
  more: "Plus de portions",
  removeRecipe: "Retirer",
  mine: "Votre version",
  addLabel: "Ajouter un article",
  addPlaceholder: "Ajoutez un article, p. ex. du lait",
  amountPlaceholder: "Quantité",
  addButton: "Ajouter",
  aiTitle: "Modifier la liste avec l’IA",
  aiPlaceholder: "p. ex. je fais des tacos vendredi · sans piment · vide la liste",
  aiButton: "Mettre à jour",
  aiWorking: "Mise à jour de votre liste…",
  aiDone: (n) => (n === 1 ? "C’est fait : 1 modification." : `C’est fait : ${n} modifications.`),
  aiNothing: "Rien à changer. Essayez « ajoute ce qu’il faut pour des crêpes » ou « enlève les produits laitiers ».",
  aiErrors: {
    limit: "Vous avez utilisé les mises à jour IA du jour. Réessayez demain.",
    busy: "Beaucoup de monde cuisine en ce moment. Réessayez dans une minute.",
    failed: "Ça n’a pas marché. Veuillez réessayer.",
    unavailable: "L’IA n’est pas disponible pour le moment.",
    network: "Pas de connexion. Vérifiez internet et réessayez.",
  },
  aisles: {
    vegetables: "Légumes et herbes",
    fruit: "Fruits",
    bakery: "Pain et boulangerie",
    meat: "Viande et poisson",
    dairy: "Produits laitiers et œufs",
    frozen: "Surgelés",
    pantry: "Épicerie",
    spices: "Épices et assaisonnements",
    drinks: "Boissons",
    other: "Autres",
  },
  sorting: "Tri par rayons…",
  edit: "Modifier",
  save: "Enregistrer",
  cancel: "Annuler",
  remove: "Retirer de la liste",
  less: "Moins",
  name: "Article",
  amount: "Quantité",
  from: (t) => `Pour ${t}`,
  inBasket: (n) => `Dans le panier (${n})`,
  clearChecked: "Retirer les articles cochés",
  copy: "Copier la liste",
  copied: "Copiée",
  share: "Partager la liste",
  shareTitle: "Ma liste de courses",
  print: "Imprimer",
  clearAll: "Vider la liste",
  clearedToast: "La liste a été vidée",
  removedItem: (n) => `${n} a été retiré`,
  changedItem: "modifié",
};

const de: ShopDict = {
  title: "Einkaufsliste",
  open: "Einkaufsliste öffnen",
  add: "Auf die Einkaufsliste",
  inList: "Auf deiner Einkaufsliste",
  panelHint: "Hake ab, was du schon hast – das kommt nicht auf die Liste.",
  addedToast: (t) => `${t} steht auf deiner Einkaufsliste`,
  removedToast: (t) => `${t} wurde von der Einkaufsliste genommen`,
  openList: "Liste öffnen",
  undo: "Rückgängig",
  empty: "Deine Liste ist leer. Tippe bei einem Rezept auf „Auf die Einkaufsliste“ oder schreib oben, was du brauchst.",
  left: (n) => (n === 1 ? "Noch 1 Artikel zu kaufen" : `Noch ${n} Artikel zu kaufen`),
  allDone: "Alles ist im Korb.",
  basket: "Rezepte auf der Liste",
  servings: (n) => (n === 1 ? "1 Portion" : `${n} Portionen`),
  fewer: "Weniger Portionen",
  more: "Mehr Portionen",
  removeRecipe: "Entfernen",
  mine: "Deine Version",
  addLabel: "Artikel hinzufügen",
  addPlaceholder: "Artikel hinzufügen, z. B. Milch",
  amountPlaceholder: "Menge",
  addButton: "Hinzufügen",
  aiTitle: "Liste mit KI anpassen",
  aiPlaceholder: "z. B. am Freitag gibt’s Tacos · ohne Chili · Liste leeren",
  aiButton: "Anpassen",
  aiWorking: "Deine Liste wird angepasst …",
  aiDone: (n) => (n === 1 ? "Fertig: 1 Änderung." : `Fertig: ${n} Änderungen.`),
  aiNothing: "Nichts zu ändern. Versuch „füge hinzu, was ich für Pfannkuchen brauche“ oder „ohne Milchprodukte“.",
  aiErrors: {
    limit: "Du hast die KI-Anpassungen für heute verbraucht. Versuch es morgen wieder.",
    busy: "Gerade kochen sehr viele. Versuch es in einer Minute noch mal.",
    failed: "Das hat nicht geklappt. Bitte versuch es noch einmal.",
    unavailable: "Die KI ist gerade nicht verfügbar.",
    network: "Keine Verbindung. Prüfe dein Internet und versuch es noch einmal.",
  },
  aisles: {
    vegetables: "Gemüse & Kräuter",
    fruit: "Obst",
    bakery: "Brot & Backwaren",
    meat: "Fleisch & Fisch",
    dairy: "Milchprodukte & Eier",
    frozen: "Tiefkühl",
    pantry: "Vorrat",
    spices: "Gewürze",
    drinks: "Getränke",
    other: "Sonstiges",
  },
  sorting: "Wird nach Abteilungen sortiert …",
  edit: "Bearbeiten",
  save: "Speichern",
  cancel: "Abbrechen",
  remove: "Von der Liste nehmen",
  less: "Weniger",
  name: "Artikel",
  amount: "Menge",
  from: (t) => `Für ${t}`,
  inBasket: (n) => `Im Korb (${n})`,
  clearChecked: "Abgehakte entfernen",
  copy: "Liste kopieren",
  copied: "Kopiert",
  share: "Liste teilen",
  shareTitle: "Meine Einkaufsliste",
  print: "Drucken",
  clearAll: "Liste leeren",
  clearedToast: "Die Liste wurde geleert",
  removedItem: (n) => `${n} wurde entfernt`,
  changedItem: "geändert",
};

const dicts: Record<Locale, ShopDict> = { en, es, fr, de };
export const shopDict = (locale: Locale): ShopDict => dicts[locale];
