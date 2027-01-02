/**
 * The foods without a drawing of their own, which is most of the ingredient register (lib/kitchen/register.ts): the
 * shelf they stand on, and the drawing that stands there for them. What is not named here is a jar in the cupboard.
 */
import type { ShelfId } from "./foods";

/** shelf | drawing in assets/foods.svg | register items */
const ROWS = `
meat     | tray   | turkey duck game ham liver-pate smoked-haddock salt-cod smoked-salmon mackerel tuna sardines trout herring mussels clams squid octopus crab scallops lobster fish-bones roe tempeh
dairy    | tub    | buttermilk cream-cheese ricotta mascarpone quark fresh-cheese cotija goat-cheese blue-cheese halloumi paneer ice-cream
veg      | greens | leeks sweet-potatoes celeriac parsnips swede turnips beetroot radishes daikon poblano squash kale chard pak-choi cauliflower brussels-sprouts napa-cabbage bean-sprouts peas edamame broad-beans fennel asparagus artichokes okra rocket tomatillos horseradish cassava
fresh    | herbs  | galangal lemongrass lime-leaves curry-leaves thai-basil rosemary chives tarragon sage fresh-oregano fresh-herbs pandan
fresh    | fruit  | plantains green-papaya apples pears bananas pineapple mango plums peaches cherries grapes melon figs rhubarb kiwi passion-fruit berries blueberries strawberries raspberries pomegranate
cupboard | packet | flatbread pitta naan muffins pastry filo pastry-rounds wonton porcini candied-peel tortilla-chips breadcrumbs lasagne-sheets gnocchi rice-paper rice-cakes sushi-rice sticky-rice risotto-rice paella-rice rice-flour bulgur couscous quinoa barley oats polenta hominy cornmeal semolina tapioca farofa chickpea-flour poha desiccated-coconut fava-beans dal split-peas dashi kombu nori almonds ground-almonds walnuts cashews pistachios hazelnuts pecans chestnuts pine-nuts sesame-seeds pumpkin-seeds poppy-seeds chia-seeds raisins prunes dates dried-apricots barberries crispy-onions pork-rinds chocolate cocoa coffee ladyfingers gingerbread biscuits gelatine`;

type Place = { shelf: ShelfId; pic: string };

const places = new Map<string, Place>(
  ROWS.trim()
    .split("\n")
    .flatMap((row) => {
      const [shelf, pic, items] = row.split("|").map((c) => c.trim());
      return items.split(" ").map((id): [string, Place] => [id, { shelf: shelf as ShelfId, pic }]);
    }),
);

const JAR: Place = { shelf: "cupboard", pic: "jar" };

/** Where a thing from the register stands, and as what. */
export const placeOf = (id: string): Place => places.get(id) ?? JAR;
