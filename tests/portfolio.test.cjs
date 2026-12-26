const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const code = fs.readFileSync(path.join(root, "script.js"), "utf8");
const data = fs.readFileSync(path.join(root, "projects.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(data + "\n globalThis.projects = portfolioProjects;", context);
vm.runInContext(code.slice(code.indexOf("function filterProjectList"), code.indexOf("function externalLink")) + "\n globalThis.filter = filterProjectList;", context);
const ids = result => Array.from(result, p => p.id);
test("all four original projects are retained", () => assert.deepEqual(ids(context.filter(context.projects, "all", "")), [14,4,5,1]));
test("category filter", () => assert.deepEqual(ids(context.filter(context.projects, "websites", "")), [4,5]));
test("category and search combine", () => assert.deepEqual(ids(context.filter(context.projects, "dashboards", "CSV")), [14]));
test("search is case-insensitive and trims whitespace", () => assert.deepEqual(ids(context.filter(context.projects, "all", "  REACT  ")), [1]));
test("search includes project features", () => assert.deepEqual(ids(context.filter(context.projects, "all", " dark mode ")), [1]));
test("empty result", () => assert.equal(context.filter(context.projects, "commerce", "northstar").length, 0));
test("all images exist and IDs are unique", () => {
  assert.equal(new Set(ids(context.projects)).size, context.projects.length);
  context.projects.forEach(p => assert.ok(fs.existsSync(path.join(root, p.image))));
});
test("TechStore links to the current v2 repository", () => assert.equal(context.projects.find(p => p.id === 1).github,"https://github.com/lilysadatrasoul/techstore-v2"));
test("contact endpoint preserved and both JS files loaded deferred", () => {
  const html = fs.readFileSync(path.join(root,"index.html"),"utf8");
  assert.match(html,/action="https:\/\/formspree\.io\/f\/mljjqbvw"/);
  assert.match(html,/<script src="projects\.js(?:\?v=[^"]+)?" defer>/);
  assert.match(html,/<script src="script\.js(?:\?v=[^"]+)?" defer>/);
});
