import { cpSync, mkdirSync, rmSync } from "node:fs";

const outputDirectory = new URL("../dist/", import.meta.url);
rmSync(outputDirectory, { recursive: true, force: true });
mkdirSync(outputDirectory, { recursive: true });

for (const file of ["index.html", "admin.html", "certification.html"]) {
  cpSync(new URL(`../${file}`, import.meta.url), new URL(file, outputDirectory));
}
for (const directory of ["assets", "css", "js", "pages"]) {
  cpSync(new URL(`../${directory}`, import.meta.url), new URL(directory, outputDirectory), { recursive: true });
}
