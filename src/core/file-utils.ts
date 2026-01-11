import path from "path";
import { CLIError, VIDEO_EXTENSIONS, AUDIO_EXTENSIONS, type OutputFormat } from "../utils/validation";

export class FileUtils {
  static async validateInputFile(filePath: string): Promise<void> {
    const file = Bun.file(filePath);
    const exists = await file.exists();

    if (!exists) {
      throw new CLIError(
        `File not found: ${filePath}`,
        1,
        "Please check the file path and try again"
      );
    }
  }

  static isVideoFile(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    return VIDEO_EXTENSIONS.includes(ext);
  }

  static isAudioFile(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    return AUDIO_EXTENSIONS.includes(ext);
  }

  static isSupportedFile(filePath: string): boolean {
    return this.isVideoFile(filePath) || this.isAudioFile(filePath);
  }

  static validateFileType(filePath: string): void {
    if (!this.isSupportedFile(filePath)) {
      const ext = path.extname(filePath);
      throw new CLIError(
        `Unsupported file type: ${ext}`,
        1,
        `Supported formats: ${[...VIDEO_EXTENSIONS, ...AUDIO_EXTENSIONS].join(", ")}`
      );
    }
  }

  static generateOutputPath(inputPath: string, format: OutputFormat): string {
    const dir = path.dirname(inputPath);
    const basename = path.basename(inputPath, path.extname(inputPath));
    return path.join(dir, `${basename}.${format}`);
  }

  static getAbsolutePath(filePath: string): string {
    return path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
  }
}
