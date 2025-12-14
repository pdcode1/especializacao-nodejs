import { AuthApi } from "./api/auth/index.ts";
import { LmsApi } from "./api/lms/index.ts";
import { Core } from "./core/core.ts";

const core = new Core();
new AuthApi(core).init();
new LmsApi(core).init()

core.router.get('/', (req, res) => {
  res.status(200).end('hello');
});


core.init();