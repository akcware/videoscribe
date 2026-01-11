export class Logger {
  private static colors = {
    reset: "\x1b[0m",
    red: "\x1b[31m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    cyan: "\x1b[36m",
  };

  static progress(step: number, total: number, message: string): void {
    console.log(`${this.colors.cyan}[${step}/${total}]${this.colors.reset} ${message}`);
  }

  static success(message: string): void {
    console.log(`${this.colors.green}✓ ${message}${this.colors.reset}`);
  }

  static error(message: string): void {
    console.error(`${this.colors.red}✗ Error:${this.colors.reset} ${message}`);
  }

  static warning(message: string): void {
    console.log(`${this.colors.yellow}⚠ Warning:${this.colors.reset} ${message}`);
  }

  static info(message: string): void {
    console.log(`${this.colors.blue}ℹ ${message}${this.colors.reset}`);
  }

  static suggestion(message: string): void {
    console.log(`${this.colors.yellow}💡 Suggestion:${this.colors.reset} ${message}`);
  }
}
