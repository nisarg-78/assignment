// populates a running server with the demo data from the readme
// usage: node scripts/seed.mjs [http://localhost:3000]

const base = process.argv[2] ?? 'http://localhost:3000';

const j = async (method, path, body) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}`);
  return res.json();
};

try {
  const restaurant = await j('POST', '/restaurants', { name: 'Midaas Grill' });
  console.log(`restaurant: ${restaurant.name} (${restaurant.id})`);

  const flour = await j('POST', `/restaurants/${restaurant.id}/ingredients`, {
    name: 'Flour',
  });
  console.log(`ingredient: ${flour.name} (${flour.id})`);

  const oven = await j('POST', `/restaurants/${restaurant.id}/equipment`, {
    name: 'Oven',
    capacity: 1,
    quantity: 2,
  });
  console.log(`equipment: ${oven.name} (${oven.id})`);

  const pizza = await j('POST', `/restaurants/${restaurant.id}/menu-items`, {
    name: 'Pizza',
    recipe: {
      steps: [
        { description: 'Bake', duration: 600, equipmentId: oven.id },
      ],
      ingredients: [{ ingredientId: flour.id, quantity: 1 }],
    },
  });
  console.log(`recipe a: ${pizza.name} (${pizza.id})`);

  const salad = await j('POST', `/restaurants/${restaurant.id}/menu-items`, {
    name: 'Salad',
    recipe: {
      steps: [{ description: 'Toss', duration: 120 }],
      ingredients: [],
    },
  });
  console.log(`recipe b: ${salad.name} (${salad.id})`);

  const orderOne = await j('POST', `/restaurants/${restaurant.id}/orders`, {
    items: [{ menuItemId: pizza.id, quantity: 2 }],
  });
  const orderTwo = await j('POST', `/restaurants/${restaurant.id}/orders`, {
    items: [
      { menuItemId: pizza.id, quantity: 1 },
      { menuItemId: salad.id, quantity: 1 },
    ],
  });

  const seconds = (order) =>
    Math.round(
      (new Date(order.estimatedTime) - new Date(order.createdAt)) / 1000,
    );
  console.log(`order 1 (pizza x2): estimated in ${seconds(orderOne)}s`);
  console.log(`order 2 (pizza + salad): estimated in ${seconds(orderTwo)}s`);
  console.log(`\nall orders: GET ${base}/restaurants/${restaurant.id}/orders`);
} catch (error) {
  console.error(`seed failed: ${error.message} , is the server on ${base}?`);
  process.exit(1);
}
