import { FileUtils } from "../core/file-utils";
import { AudioExtractor } from "../core/audio-extractor";
import { Transcriber } from "../core/transcriber";
import { SubtitleEmbedder } from "../core/subtitle-embedder";
import { Validator, type OutputFormat, type WhisperModel } from "../utils/validation";
import { Logger } from "../utils/logger";

export interface AddSubtitlesOptions {
  inputFile: string;
  format: OutputFormat;
  model: WhisperModel;
  language?: string;
  embed?: boolean;
}

export async function addSubtitles(options: AddSubtitlesOptions): Promise<void> {
  const startTime = Date.now();

  // Convert to absolute path
  const inputPath = FileUtils.getAbsolutePath(options.inputFile);

  // Validate input file exists
  await FileUtils.validateInputFile(inputPath);

  // Validate file type
  FileUtils.validateFileType(inputPath);

  // Check system prerequisites
  await Validator.checkSystemPrerequisites();

  // Determine if we need to extract audio
  const isVideo = FileUtils.isVideoFile(inputPath);
  const isAudio = FileUtils.isAudioFile(inputPath);

  let audioPath: string;
  let shouldCleanup = false;

  if (isVideo) {
    // Extract audio from video
    audioPath = await AudioExtractor.extractAudio(inputPath);
    shouldCleanup = true;
  } else if (isAudio) {
    // Use audio file directly
    Logger.progress(2, 4, "Using audio file directly (no extraction needed)");
    audioPath = inputPath;
  } else {
    throw new Error("Unsupported file type");
  }

  try {
    // Generate output path
    const outputPath = FileUtils.generateOutputPath(inputPath, options.format);

    // Run transcription
    await Transcriber.transcribe({
      audioPath,
      outputPath,
      format: options.format,
      language: options.language,
      model: options.model,
    });

    // Success!
    Logger.progress(4, 4, "Writing subtitle file...");

    console.log();
    Logger.success(`Subtitles generated successfully`);
    Logger.info(`Subtitle file: ${outputPath}`);

    // Embed subtitles if requested and input is a video file
    if (options.embed && isVideo) {
      // Only embed SRT subtitles (MP4 doesn't support embedded JSON)
      if (options.format === "srt") {
        const embeddedVideoPath = await SubtitleEmbedder.embedSubtitles({
          videoPath: inputPath,
          subtitlePath: outputPath,
          language: options.language,
        });

        Logger.success(`Subtitles embedded into video`);
        Logger.info(`Video with subtitles: ${embeddedVideoPath}`);
      } else {
        Logger.warning("Embedding only works with SRT format, skipping embed");
      }
    } else if (options.embed && !isVideo) {
      Logger.warning("Cannot embed subtitles into audio files, skipping embed");
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    Logger.info(`Total time: ${duration}s`);
  } finally {
    // Clean up temporary audio file if needed
    if (shouldCleanup) {
      await AudioExtractor.cleanup(audioPath);
    }
  }
}
