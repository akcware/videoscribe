import path from "path";
import { CLIError } from "../utils/validation";
import { Logger } from "../utils/logger";

export interface EmbedOptions {
  videoPath: string;
  subtitlePath: string;
  language?: string;
}

export class SubtitleEmbedder {
  static async embedSubtitles(options: EmbedOptions): Promise<string> {
    Logger.info("Embedding subtitles into video...");

    // Generate output filename: video.mp4 -> video-subtitled.mp4
    const dir = path.dirname(options.videoPath);
    const ext = path.extname(options.videoPath);
    const basename = path.basename(options.videoPath, ext);
    const outputPath = path.join(dir, `${basename}-subtitled${ext}`);

    // Build FFmpeg command to embed soft subtitles
    const args = [
      "-i", options.videoPath,
      "-i", options.subtitlePath,
      "-c", "copy",              // Copy video and audio streams (no re-encoding)
      "-c:s", "mov_text",        // Subtitle codec for MP4 (use 'srt' for MKV)
      "-y",                      // Overwrite output file
    ];

    // Add language metadata if provided
    if (options.language) {
      args.push("-metadata:s:s:0", `language=${options.language}`);
    }

    args.push(outputPath);

    const proc = Bun.spawn(["ffmpeg", ...args], {
      stdout: "pipe",
      stderr: "pipe",
    });

    const exitCode = await proc.exited;

    if (exitCode !== 0) {
      const stderr = await new Response(proc.stderr).text();
      throw new CLIError(
        "Failed to embed subtitles into video",
        1,
        `FFmpeg error: ${stderr.slice(-300)}`
      );
    }

    return outputPath;
  }
}
