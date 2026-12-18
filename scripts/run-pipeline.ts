import { runPipeline } from "../src/lib/pipeline/run";
runPipeline({ trigger: "cli", maxProcess: Number(process.env.MAX ?? 40) })
  .then((r) => { console.log(JSON.stringify(r, null, 2)); process.exit(0); })
  .catch((e) => { console.error(e); process.exit(1); });
