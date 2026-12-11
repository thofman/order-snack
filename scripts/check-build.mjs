// Fails when the committed src/main.js is out of date with src/main.ts.
import {execFileSync} from "node:child_process";
import {mkdtempSync, readFileSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

const out = mkdtempSync(join(tmpdir(), "order-snack-"));
try {
    execFileSync("npx", ["tsc", "--outDir", out], {stdio: "inherit"});
    const fresh = readFileSync(join(out, "main.js"), "utf8");
    const committed = readFileSync("src/main.js", "utf8");
    if (fresh !== committed) {
        console.error("src/main.js is out of date. Run `npm run build`.");
        process.exit(1);
    }
    console.log("src/main.js is up to date.");
} finally {
    rmSync(out, {recursive: true, force: true});
}
