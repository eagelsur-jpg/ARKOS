const fs = require("fs");

const checks = [
  "architecture",
  "docs",
  "packages",
  "services",
  "apps"
];

console.log("\n🚀 ARKOS Doctor\n");

let ok = true;

for (const dir of checks) {
  if (fs.existsSync(dir)) {
    console.log("✓", dir);
  } else {
    console.log("✗", dir);
    ok = false;
  }
}

console.log("");

if (ok) {
  console.log("✅ System Healthy");
} else {
  console.log("❌ System Incomplete");
}
