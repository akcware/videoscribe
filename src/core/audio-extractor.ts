import path from "path";
import { tmpdir } from "os";
import { unlink } from "fs/promises";
import { CLIError } from "../utils/validation";
import { Logger } from "../utils/logger";

export class AudioExtractor {
  private static tempFiles: Set<string> = new Set();

  static {
    process.on("SIGINT", async () => {
      await this.cleanupAll();
      process.exit(130);
    });
  }

  static async extractAudio(videoPath: string): Promise<string> {
    Logger.progress(2, 4, "Extracting audio from video...");

    const tempAudioPath = path.join(
      tmpdir(),
      `videoscribe-${Date.now()}-${Math.random().toString(36).substring(7)}.wav`
    );

    this.tempFiles.add(tempAudioPath);

    const proc = Bun.spawn([
      "ffmpeg",
      "-i", videoPath,
      "-vn",                    // No video
      "-af", "volume=30dB",     // Boost volume by 30dB for very quiet audio
      "-acodec", "pcm_s16le",   // PCM 16-bit
      "-ar", "16000",           // 16kHz sample rate
      "-ac", "1",               // Mono
      "-y",                     // Overwrite
      tempAudioPath
    ], {
      stdout: "pipe",
      stderr: "pipe"
    });

    const exitCode = await proc.exited;

    if (exitCode !== 0) {
      const stderr = await new Response(proc.stderr).text();
      this.cleanup(tempAudioPath);
      throw new CLIError(
        "Failed to extract audio from video",
        1,
        `FFmpeg error: ${stderr.slice(0, 200)}`
      );
    }

    Logger.success("Audio extracted successfully");
    return tempAudioPath;
  }

  static async cleanup(filePath: string): Promise<void> {
    try {
      if (this.tempFiles.has(filePath)) {
        await unlink(filePath);
        this.tempFiles.delete(filePath);
      }
    } catch (error) {
      // Silently ignore cleanup errors (file might not exist)
    }
  }

  static async cleanupAll(): Promise<void> {
    const cleanupPromises = Array.from(this.tempFiles).map(file => this.cleanup(file));
    await Promise.all(cleanupPromises);
  }
}
