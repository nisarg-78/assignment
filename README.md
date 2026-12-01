# midaas

## Run the server

```bash
npm install
npm run start:dev              # in-memory db
SQLITE_PATH=data/midaas.sqlite3 npm run start:dev   # file db
```

`ESTIMATION_STRATEGY=fifo|parallel` picks the order estimation strategy (default `fifo`). `PORT` defaults to 3000.

## Try it with curl

Ids come from each response , paste them into the next command.

```bash
# create restaurant
curl -X POST localhost:3000/restaurants -H 'content-type: application/json' -d '{"name":"Midaas Grill"}'

# create ingredient
curl -X POST localhost:3000/restaurants/<RID>/ingredients -H 'content-type: application/json' -d '{"name":"Flour"}'

# create equipment (2 oven slots)
curl -X POST localhost:3000/restaurants/<RID>/equipment -H 'content-type: application/json' -d '{"name":"Oven","capacity":1,"quantity":2}'

# recipe a: bake 600s in the oven, uses flour
curl -X POST localhost:3000/restaurants/<RID>/menu-items -H 'content-type: application/json' -d '{"name":"Pizza","recipe":{"steps":[{"description":"Bake","duration":600,"equipmentId":"<OVEN>"}],"ingredients":[{"ingredientId":"<FLOUR>","quantity":1}]}}'

# recipe b: hands only, 120s
curl -X POST localhost:3000/restaurants/<RID>/menu-items -H 'content-type: application/json' -d '{"name":"Salad","recipe":{"steps":[{"description":"Toss","duration":120}],"ingredients":[]}}'

# place order: pizza x2
curl -X POST localhost:3000/restaurants/<RID>/orders -H 'content-type: application/json' -d '{"items":[{"menuItemId":"<PIZZA>","quantity":2}]}'

# place order: pizza x1 + salad x1
curl -X POST localhost:3000/restaurants/<RID>/orders -H 'content-type: application/json' -d '{"items":[{"menuItemId":"<PIZZA>","quantity":1},{"menuItemId":"<SALAD>","quantity":1}]}'

# time estimation for all orders
curl localhost:3000/restaurants/<RID>/orders
```

With `fifo` the second order's estimate includes the first as backlog; with `ESTIMATION_STRATEGY=parallel` both orders run at once, bounded by oven slots.

Or let the script do it: `npm run seed` (optionally `npm run seed -- http://localhost:3001`).
