import { nodewhisper } from "nodejs-whisper";
import type { OutputFormat, WhisperModel } from "../utils/validation";
import { CLIError } from "../utils/validation";
import { Logger } from "../utils/logger";
import { unlink } from "fs/promises";
import path from "path";

export interface TranscribeOptions {
  audioPath: string;
  outputPath: string;
  format: OutputFormat;
  language?: string;
  model: WhisperModel;
}

export class Transcriber {
  static async transcribe(options: TranscribeOptions): Promise<string> {
    Logger.progress(3, 4, `Running Whisper transcription with ${options.model} model...`);
    Logger.info("This may take a few minutes depending on file size and model");

    try {
      const whisperOptions: any = {
        outputInText: false,
        outputInVtt: false,
        outputInSrt: options.format === "srt",
        outputInCsv: false,
        outputInJson: options.format === "json",
        translateToEnglish: false,
      };

      if (options.language) {
        whisperOptions.language = options.language;
      }

      // nodejs-whisper outputs to the same directory as the input file
      // We need to work around this by temporarily using the audio path's directory
      const result = await nodewhisper(options.audioPath, {
        modelName: options.model,
        autoDownloadModelName: options.model,
        removeWavFileAfterTranscription: false,
        whisperOptions,
      });

      Logger.success("Transcription completed");

      // The library generates output files with the full audio filename + extension
      // e.g., /tmp/audio.wav -> /tmp/audio.wav.srt
      const generatedFile = `${options.audioPath}.${options.format}`;

      // Check if the generated file exists
      const file = Bun.file(generatedFile);
      if (await file.exists()) {
        // Copy to desired output location
        const content = await file.text();
        await Bun.write(options.outputPath, content);

        // Clean up the generated file if it's not the same as output
        if (generatedFile !== options.outputPath) {
          try {
            await unlink(generatedFile);
          } catch {
            // Ignore cleanup errors
          }
        }
      } else {
        throw new Error(`Generated subtitle file not found at: ${generatedFile}`);
      }

      return options.outputPath;
    } catch (error) {
      if (error instanceof Error) {
        throw new CLIError(
          "Transcription failed",
          1,
          `Error: ${error.message}`
        );
      }
      throw new CLIError("Transcription failed with unknown error");
    }
  }
}
