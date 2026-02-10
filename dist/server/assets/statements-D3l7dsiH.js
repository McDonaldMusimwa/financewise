import { T as TSS_SERVER_FUNCTION, a as getServerFnById, c as createServerFn } from "../server.js";
import "./polyfills-Ch4aLodV.js";
const createSsrRpc = (functionId, importer) => {
  const url = "/_serverFn/" + functionId;
  const serverFnMeta = { id: functionId };
  const fn = async (...args) => {
    const serverFn = await getServerFnById(functionId);
    return serverFn(...args);
  };
  return Object.assign(fn, {
    url,
    serverFnMeta,
    [TSS_SERVER_FUNCTION]: true
  });
};
const uploadStatement = createServerFn({
  method: "POST"
}).handler(createSsrRpc("72c37bc8e38ad5b598bbdd79c277d79a0e65e3aa54d09cf41d362e35f807b1ee"));
const getStatements = createServerFn({
  method: "GET"
}).inputValidator((userId) => userId).handler(createSsrRpc("08c6de0a123e0e70fef5f3281ac17d8db832d84c4f3a7ff1c1238f6d4a032a9d"));
const getStatementById = createServerFn({
  method: "GET"
}).inputValidator((id) => id).handler(createSsrRpc("975d718445fcac1293973384dcf68034da93544544fb9e5251a9b157738128e2"));
const getTransactionsByStatement = createServerFn({
  method: "GET"
}).inputValidator((statementId) => statementId).handler(createSsrRpc("fa826e0287f34a1a28be09ee6c085817e92ac490286398c8ba308e3da09e6036"));
createServerFn({
  method: "GET"
}).inputValidator((data) => data).handler(createSsrRpc("ef35634f3427245dc14d66e0196446fa7fc7a440ad91c2dcac841494b576bcb6"));
const getCategoryAnalysis = createServerFn({
  method: "GET"
}).inputValidator((statementId) => statementId).handler(createSsrRpc("4aa66870ad94fe39a4a27322d454a182c61b98ae52cece440bd01e0f62f505a7"));
export {
  getStatementById as a,
  getTransactionsByStatement as b,
  getCategoryAnalysis as c,
  getStatements as g,
  uploadStatement as u
};
