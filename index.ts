import { ProductsApi } from "./api/products/index.ts";
import { Core } from "./core/core.ts";
import { RouteError } from "./core/utils/route-error.ts"

const core = new Core();

new ProductsApi(core).init();

core.router.get('/', (req, res) => {
  res.status(200).end('hello');
});

core.init();