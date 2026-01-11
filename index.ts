#!/usr/bin/env bun

import { parseArgs } from "util";
import { addSubtitles } from "./src/commands/add-subtitles";
import { Validator, handleError } from "./src/utils/validation";
import { Logger } from "./src/utils/logger";

const HELP_TEXT = `
videoscribe - Add subtitles to videos using Whisper AI

USAGE:
  videoscribe add-subtitles <input-file> [options]

COMMANDS:
  add-subtitles    Generate subtitles for a video or audio file

OPTIONS:
  -f, --format <format>    Output format: srt or json (default: srt)
  -m, --model <model>      Whisper model: tiny, base, small, medium, large (default: base)
  -l, --lang <language>    Language code (e.g., en, es, fr). Auto-detect if not specified
  -e, --embed              Embed subtitles into video file (creates *-subtitled.mp4)
  -h, --help              Show this help message

EXAMPLES:
  # Generate SRT subtitles (auto-detect language)
  videoscribe add-subtitles video.mp4

  # Generate and embed subtitles into video
  videoscribe add-subtitles video.mp4 --embed

  # Generate JSON format subtitles
  videoscribe add-subtitles video.mp4 --format json

  # Specify language for better accuracy
  videoscribe add-subtitles video.mp4 --lang de

  # Use a different model
  videoscribe add-subtitles video.mp4 --model small

  # Combine options: German, small model, embedded
  videoscribe add-subtitles video.mp4 -l de -m small -e

SYSTEM REQUIREMENTS:
  - ffmpeg (for video processing)
  - make or mingw32-make (for Whisper compilation)

SUPPORTED FILE TYPES:
  Video: .mp4, .avi, .mov, .mkv, .webm, .flv, .wmv
  Audio: .mp3, .wav, .m4a, .flac, .ogg, .aac

For more information, visit: https://github.com/yourusername/videoscribe
`;

async function main() {
  try {
    const args = Bun.argv.slice(2); // Remove 'bun' and script path

    if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
      console.log(HELP_TEXT);
      process.exit(0);
    }

    const { values, positionals } = parseArgs({
      args,
      options: {
        format: { type: "string", short: "f", default: "srt" },
        model: { type: "string", short: "m", default: "base" },
        lang: { type: "string", short: "l" },
        embed: { type: "boolean", short: "e" },
        help: { type: "boolean", short: "h" },
      },
      strict: false,
      allowPositionals: true,
    });

    const subcommand = positionals[0];

    if (!subcommand) {
      Logger.error("No command specified");
      console.log(HELP_TEXT);
      process.exit(1);
    }

    if (subcommand === "add-subtitles") {
      const inputFile = positionals[1];

      if (!inputFile) {
        Logger.error("No input file specified");
        Logger.suggestion("Usage: videoscribe add-subtitles <input-file>");
        process.exit(1);
      }

      // Validate options
      const format = Validator.validateFormat(values.format as string);
      const model = Validator.validateModel(values.model as string);
      const language = values.lang as string | undefined;
      const embed = values.embed as boolean | undefined;

      // Run the command
      await addSubtitles({
        inputFile,
        format,
        model,
        language,
        embed,
      });
    } else {
      Logger.error(`Unknown command: ${subcommand}`);
      Logger.suggestion("Use 'videoscribe --help' to see available commands");
      process.exit(1);
    }
  } catch (error) {
    handleError(error);
  }
}

main();
