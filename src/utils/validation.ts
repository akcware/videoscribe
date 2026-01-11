import { Logger } from "./logger";

export class CLIError extends Error {
  constructor(
    message: string,
    public exitCode: number = 1,
    public suggestion?: string
  ) {
    super(message);
    this.name = "CLIError";
  }
}

export const VALID_FORMATS = ["srt", "json"] as const;
export type OutputFormat = typeof VALID_FORMATS[number];

export const VALID_MODELS = ["tiny", "base", "small", "medium", "large"] as const;
export type WhisperModel = typeof VALID_MODELS[number];

export const VIDEO_EXTENSIONS = [".mp4", ".avi", ".mov", ".mkv", ".webm", ".flv", ".wmv"];
export const AUDIO_EXTENSIONS = [".mp3", ".wav", ".m4a", ".flac", ".ogg", ".aac"];

export class Validator {
  static validateFormat(format: string): OutputFormat {
    if (!VALID_FORMATS.includes(format as OutputFormat)) {
      throw new CLIError(
        `Invalid format: ${format}`,
        1,
        `Valid formats are: ${VALID_FORMATS.join(", ")}`
      );
    }
    return format as OutputFormat;
  }

  static validateModel(model: string): WhisperModel {
    if (!VALID_MODELS.includes(model as WhisperModel)) {
      throw new CLIError(
        `Invalid model: ${model}`,
        1,
        `Valid models are: ${VALID_MODELS.join(", ")}`
      );
    }
    return model as WhisperModel;
  }

  static async checkCommand(command: string, installUrl?: string): Promise<void> {
    try {
      const proc = Bun.spawn([command, "-version"], {
        stdout: "pipe",
        stderr: "pipe",
      });

      await proc.exited;

      // Read both stdout and stderr
      const stdout = await new Response(proc.stdout).text();
      const stderr = await new Response(proc.stderr).text();
      const output = stdout + stderr;

      // Check if output contains version information
      // ffmpeg outputs to stderr by default, so we check both
      if (!output.toLowerCase().includes("version") && !output.toLowerCase().includes(command)) {
        throw new Error("Command found but version check failed");
      }
    } catch {
      const suggestion = installUrl
        ? `Install ${command} from ${installUrl}`
        : `Make sure ${command} is installed and available in your PATH`;

      throw new CLIError(
        `${command} is not installed or not in PATH`,
        1,
        suggestion
      );
    }
  }

  static async checkSystemPrerequisites(): Promise<void> {
    Logger.progress(1, 4, "Checking system prerequisites...");

    try {
      await this.checkCommand("ffmpeg", "https://ffmpeg.org/download.html");
      await this.checkCommand("make");
    } catch (error) {
      if (error instanceof CLIError) {
        throw error;
      }
      throw new CLIError("Failed to check system prerequisites");
    }
  }
}

export function handleError(error: unknown): never {
  if (error instanceof CLIError) {
    Logger.error(error.message);
    if (error.suggestion) {
      Logger.suggestion(error.suggestion);
    }
    process.exit(error.exitCode);
  }

  if (error instanceof Error) {
    Logger.error(`Unexpected error: ${error.message}`);
  } else {
    Logger.error("An unexpected error occurred");
  }

  process.exit(1);
}
