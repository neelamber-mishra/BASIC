const fs = require("fs")
class BasicInterpreter {
  constructor() {
    this.program = new Map();
    this.variables = {};
    this.running = false;
    this.currentLine = null;
  }

  load(source) {
    source.split("\n").forEach(line => {
      line = line.trim();
      if (!line) return;

      const [num, ...rest] = line.split(" ");
      this.program.set(Number(num), rest.join(" "));
    });
  }
  getLineNumbers() {
    return [...this.program.keys()].sort((a, b) => a - b);
  }

  nextLine() {
    const lines = this.getLineNumbers();
    const index = lines.indexOf(this.currentLine);
    this.currentLine = lines[index + 1];
  }
  evalExpr(expr) {
    const replaced = expr.replace(/[A-Z]/g, v =>
      this.variables[v] ?? 0
    );
    return Function(`return ${replaced}`)();
  }
  execute(line) {
    const parts = line.split(" ");
    const cmd = parts[0];

    if (cmd === "PRINT") {
      console.log(this.evalExpr(parts.slice(1).join(" ")));
    }

    else if (cmd === "LET") {
      const variable = parts[1];
      const expr = parts.slice(3).join(" ");
      this.variables[variable] = this.evalExpr(expr);
    }

    else if (cmd === "GOTO") {
      this.currentLine = Number(parts[1]);
      return;
    }

    else if (cmd === "IF") {
      const thenIndex = parts.indexOf("THEN");
      const condition = parts.slice(1, thenIndex).join(" ");
      const target = Number(parts[thenIndex + 2]);

      if (this.evalExpr(condition)) {
        this.currentLine = target;
        return;
      }
    }

    else if (cmd === "END") {
      this.running = false;
      return;
    }

    this.nextLine();
  }
  run() {
    const lines = this.getLineNumbers();
    this.currentLine = lines[0];
    this.running = true;

    while (this.running && this.currentLine !== undefined) {
      const line = this.program.get(this.currentLine);
      this.execute(line);
    }
  }
}
const filename = process.argv[2];

if(!filename){
    console.error("Usage: node basic.js <file.basic>")
    process.exit(1);
}
const basic = new BasicInterpreter();

const text = fs.readFileSync(filename, "UTF8");
const source = text.toUpperCase();
basic.load(source);

basic.run();


