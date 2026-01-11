# videoscribe

A Bun-based CLI tool that automatically generates subtitles for videos using OpenAI's Whisper AI. Runs completely locally without requiring API keys.

## Features

- Generate subtitles from video or audio files
- Embed subtitles directly into video files
- Multiple output formats (SRT, JSON)
- Automatic language detection
- Multiple Whisper model sizes (tiny, base, small, medium, large)
- Fast local processing with Bun
- Clean CLI interface with progress indicators
- Single standalone executable (no dependencies required)

## System Requirements

Before using videoscribe, make sure you have the following installed:

1. **Bun** - JavaScript runtime (v1.3.5+)
   - Install from [bun.sh](https://bun.sh)

2. **FFmpeg** - Required for video processing
   - macOS: `brew install ffmpeg`
   - Linux: `sudo apt install ffmpeg` or `sudo yum install ffmpeg`
   - Windows: Download from [ffmpeg.org](https://ffmpeg.org/download.html)

3. **make** or **mingw32-make** - Required by nodejs-whisper
   - macOS/Linux: Usually pre-installed
   - Windows: Install via [chocolatey](https://chocolatey.org/) or MinGW

## Installation

### Option 1: Pre-built Executable (Recommended)

Download the latest release from [GitHub Releases](https://github.com/akcware/videoscribe/releases) and install:

```bash
# macOS/Linux
sudo cp videoscribe /usr/local/bin/
sudo chmod +x /usr/local/bin/videoscribe

# Now you can run from anywhere
videoscribe --help
```

### Option 2: Build from Source

```bash
# Clone the repository
git clone https://github.com/akcware/videoscribe.git
cd videoscribe

# Install dependencies
bun install

# Build standalone executable
bun run build

# Install globally
sudo cp ./videoscribe /usr/local/bin/videoscribe
```

### Option 3: Development Mode

```bash
# Clone the repository
git clone https://github.com/akcware/videoscribe.git
cd videoscribe

# Install dependencies
bun install

# Run directly with Bun
bun index.ts add-subtitles video.mp4
```

## Usage

### Basic Usage

Generate SRT subtitles (auto-detect language):

```bash
videoscribe add-subtitles video.mp4
```

This will create `video.srt` in the same directory as the input file.

### Embed Subtitles into Video

Generate subtitles and embed them directly into the video:

```bash
videoscribe add-subtitles video.mp4 --embed
```

This will create `video-subtitled.mp4` with burned-in subtitles.

### Output Formats

Generate JSON format subtitles:

```bash
videoscribe add-subtitles video.mp4 --format json
```

### Language Selection

Specify language for better accuracy:

```bash
videoscribe add-subtitles video.mp4 --lang en
videoscribe add-subtitles video.mp4 --lang es
videoscribe add-subtitles video.mp4 --lang fr
videoscribe add-subtitles video.mp4 --lang de
```

### Model Selection

Choose different Whisper models (larger = more accurate but slower):

```bash
# Fastest, lowest accuracy
videoscribe add-subtitles video.mp4 --model tiny

# Balanced (default)
videoscribe add-subtitles video.mp4 --model base

# Higher accuracy
videoscribe add-subtitles video.mp4 --model small

# Best accuracy, slowest
videoscribe add-subtitles video.mp4 --model medium
```

### Combined Options

```bash
# Generate German subtitles with small model and embed into video
videoscribe add-subtitles video.mp4 -l de -m small -e

# Generate JSON format with specific language
videoscribe add-subtitles video.mp4 -f json -l en -m base
```

### Help

```bash
videoscribe --help
```

## Supported File Types

**Video formats:**
- .mp4, .avi, .mov, .mkv, .webm, .flv, .wmv

**Audio formats:**
- .mp3, .wav, .m4a, .flac, .ogg, .aac

## How It Works

1. **Validates** the input file and checks system prerequisites
2. **Extracts audio** from video files using FFmpeg (16kHz mono WAV)
3. **Transcribes** the audio using Whisper AI (runs locally)
4. **Generates** subtitle files in your chosen format
5. **Cleans up** temporary files automatically

## Model Information

| Model  | Size  | Speed      | Accuracy |
|--------|-------|------------|----------|
| tiny   | ~75MB | Fastest    | Good     |
| base   | ~140MB| Fast       | Better   |
| small  | ~465MB| Medium     | Great    |
| medium | ~1.5GB| Slow       | Excellent|
| large  | ~3GB  | Very Slow  | Best     |

The models are downloaded automatically on first use and cached locally.

## Development

Run in development mode with hot reload:

```bash
bun run dev
```

Build as standalone executable:

```bash
bun run build
# or with minification
bun run build:minify
```

## Project Structure

```
videoscribe/
├── index.ts                    # CLI entry point
├── src/
│   ├── commands/
│   │   └── add-subtitles.ts   # Main command implementation
│   ├── core/
│   │   ├── audio-extractor.ts # FFmpeg video-to-audio conversion
│   │   ├── transcriber.ts     # Whisper transcription logic
│   │   └── file-utils.ts      # File operations and validation
│   └── utils/
│       ├── logger.ts          # Progress indicators and console output
│       └── validation.ts      # Input validation and error handling
├── package.json
└── README.md
```

## Troubleshooting

### "ffmpeg is not installed"
Install FFmpeg using your package manager or download from [ffmpeg.org](https://ffmpeg.org/download.html).

### "make is not installed"
Install make/mingw32-make. On Windows, you can use [Chocolatey](https://chocolatey.org/): `choco install make`

### "File not found"
Ensure the file path is correct. Use absolute paths or paths relative to your current directory.

### Slow transcription
- Try using a smaller model (`--model tiny` or `--model base`)
- First run is slower due to model download
- Larger video files take longer to process

## Technologies Used

- [Bun](https://bun.sh) - Fast JavaScript runtime
- [nodejs-whisper](https://www.npmjs.com/package/nodejs-whisper) - Whisper AI bindings
- [FFmpeg](https://ffmpeg.org) - Audio/video processing

## License

This project was created using `bun init` in bun v1.3.5.
