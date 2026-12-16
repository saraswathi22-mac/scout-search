import { copyFileSync } from "node:fs";

copyFileSync("security-headers.txt", "dist/_headers");

console.log("Production security headers copied successfully.");
