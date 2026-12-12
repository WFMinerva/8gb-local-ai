export const VERSION = "1.0.0";
export const REFERENCE = Object.freeze({
  os: "Windows 11 Pro", cpu: "Intel Core i5-14600KF",
  gpu: "NVIDIA GeForce RTX 4060 Ti", gpuCount: 1, vramGB: 8,
  ramGB: 32, memory: "DDR5-4800", storage: "NVMe",
});

export const hardware = {
  reference: "RTX 4060 Ti 8GB + 32GB RAM",
  other: "Different Windows PC / unsure",
};

export const modes = {
  explore: "Explore all options",
  commercial: "Prefer commercial-friendly terms",
};

export const categories = {
  text: { label: "Text", symbol: "Aa", cases: {
    writing: { label: "Writing & chat", pick: "qwen4",
      prompt: "Write a 120-word opening for a short film set at a quiet train station." },
    code: { label: "Coding", pick: "qwen4",
      prompt: "Write a Python function that converts a timeline in seconds to HH:MM:SS. Include three examples." },
    long: { label: "Long documents", pick: "qwen4",
      prompt: "Summarize the attached notes under Decisions, Open Questions and Next Steps." },
  } },
  image: { label: "Image", symbol: "▧", cases: {
    general: { label: "General image", pick: "local-fast",
      prompt: "A pale ceramic lamp on a warm birch desk, soft morning light, simple editorial composition." },
    poster: { label: "Chinese typography poster", pick: "local-typo-poster",
      prompt: "A minimalist cream poster with a large centered Simplified Chinese title meaning “A Letter from the Mountains” and a small ink-painted mountain below. Use a four-character title and leave the rest of the poster free of lettering." },
    edit: { label: "Edit an existing image", pick: "local-fast",
      prompt: "Change the lamp shade to matte cobalt blue. Keep the camera angle and room lighting." },
    broll: { label: "Cinematic B-roll", pick: "local-film",
      prompt: "A still frame of an empty train platform after rain, silver halation, muted greens, 35mm film grain." },
  } },
  music: { label: "Music", symbol: "♫", cases: {
    score: { label: "Main soundtrack", pick: "sa3-medium", duration: 60,
      prompt: "Instrumental film underscore, airy felt piano and soft strings, 74 BPM, slow harmonic movement, no vocals." },
    draft: { label: "Quick music draft", pick: "sa3-small-music", duration: 8,
      prompt: "Instrumental sketch, muted electric bass and brushed drums, 92 BPM, restrained groove, no vocals." },
  } },
  sfx: { label: "Sound FX", symbol: "∿", cases: {
    transition: { label: "Transition / whoosh", pick: "sa3-small-sfx", duration: 1.5,
      prompt: "A short dry airy whoosh for a video cut, fast rise and clean tail, no speech, no music." },
    ui: { label: "Interface sound", pick: "sa3-small-sfx", duration: 0.5,
      prompt: "A soft single tactile UI confirmation click, rounded attack, very short dry tail, no voice." },
    impact: { label: "Heavy cinematic impact", pick: "sa3-medium-sfx", duration: 3,
      prompt: "One heavy metallic impact in a cavernous hangar, immediate attack, short bass decay, no music or voices." },
  } },
};

const rustRelease = ["RustingStrata v1.7.0", "https://github.com/RustingStudio/RustingStrata/releases/tag/v1.7.0"];
const rustDocs = ["RustingStrata v1.7.0 usage", "https://github.com/RustingStudio/RustingStrata/blob/v1.7.0/docs/USAGE.md"];
const gguf = ["Unsloth UD-IQ4_XS files", "https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF/tree/main/UD-IQ4_XS"];
const comfyRelease = ["ComfyUI v0.47.1", "https://github.com/Comfy-Org/ComfyUI/releases/tag/v0.47.1"];
const comfyInstall = ["ComfyUI Portable for Windows", "https://docs.comfy.org/installation/comfyui_portable_windows"];
const openfilm53 = ["OpenFilm 0.5.3", "https://github.com/openfilm/openfilm/releases/tag/v0.5.3"];
const openfilm55 = ["OpenFilm 0.5.5", "https://github.com/openfilm/openfilm/releases/tag/v0.5.5"];
const comfyAudio = ["ComfyUI files & official templates", "https://huggingface.co/Comfy-Org/stable-audio-3"];
const stability = ["Stability AI self-hosted commercial licensing", "https://kb.stability.ai/knowledge-base/stable-audio-commerical-and-usage-licensing"];
const medium = ["Stability AI Medium model card", "https://huggingface.co/stabilityai/stable-audio-3-medium"];
const smallMusic = ["Stability AI Small Music model card", "https://huggingface.co/stabilityai/stable-audio-3-small-music"];
const smallSfx = ["Stability AI Small SFX model card", "https://huggingface.co/stabilityai/stable-audio-3-small-sfx"];
const comfyVersions = { comfyUI: "0.47.1", comfyUICommit: "95dbea1fc9b78aca8143144779e3a3e1754e9313", pytorch: "2.14.1+cu130" };

const imageSetup = {
  runtime: { ...comfyVersions, openFilmCLI: "0.5.3", comfyAIMDO: "0.6.0" },
  status: "reference-settings",
  statusDetail: "Reference settings with upstream model cards. The complete tested OpenFilm provider and exact workflow are pending a public export.",
  steps: [
    "On Windows with an NVIDIA driver suitable for CUDA 13, check free disk and memory. Use the ComfyUI release and Windows install guide below to set up ComfyUI. Match the reference versions when comparing timings.",
    "Review each component’s terms. Use the Comfy Org model card’s file locations and example workflows as upstream starting points. The public example may use different components and settings from the tested provider.",
    "If you have the exact provider and graph, match the settings in this recipe and test one job with other model runtimes unloaded. OpenFilm alone does not install the tested local provider.",
  ],
};

const audioSetup = {
  runtime: { ...comfyVersions, openFilmCLI: "0.5.5", python: "3.13.14", nvidiaDriver: "621.47", ffmpeg: "9.0.1", node: "24.18.0" },
  status: "upstream-template",
  statusDetail: "The official ComfyUI template is available as an upstream starting point. The exact OpenFilm provider and its MP3 post-processing are pending a public export.",
  steps: [
    "Install a CUDA 13-capable NVIDIA driver and use the pinned ComfyUI release or the linked Windows install guide. The listed FFmpeg and Node versions describe the tested provider stack.",
    "From the Comfy Org model card, manually place the selected checkpoint in models/checkpoints and the shared T5Gemma encoder in models/text_encoders. Read the terms for both before downloading.",
    "Open the upstream Stable Audio 3.0 Medium template as a starting point. Select the checkpoint and encoder from this recipe, enter the prompt, set the clip length, and queue one job. Check the clip for artifacts and unexpected vocals.",
  ],
};

const audioLicense = "Stability AI Community License. Qualifying self-hosted commercial use requires registration and compliance with the revenue threshold and other terms. Review the included Gemma terms for the encoder.";

function audio({ id, model, checkpoint, publisher, description, duration, elapsed, testedClip, limitation }) {
  return {
    id, model, description, ...audioSetup, duration,
    metrics: [
      ["CLI elapsed", elapsed + " s"],
      ["Test clip", testedClip + " s"],
      ["Recipe range", duration.join("–") + " s"],
    ],
    timing: "Historical OpenFilm 0.5.5 CLI end-to-end elapsed time for one test. Template-only timing can differ.",
    license: audioLicense,
    settings: { checkpoint, textEncoder: "t5gemma_b_b_ul2.safetensors", durationRangeSeconds: duration },
    missing: limitation,
    links: [comfyRelease, comfyInstall, comfyAudio, publisher, stability, openfilm55],
  };
}

const shard = "Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf";
const textSettings = {
  quantization: "UD-IQ4_XS", contextTokens: 131072, kCache: "q8", vCache: "q4", mtp: 0, threads: 8,
  files: [shard, "Qwen4-35B-A3B-UD-IQ4_XS-00002-of-00002.gguf"],
  listen: "127.0.0.1:8080",
};

export const recipes = {
  qwen4: {
    id: "qwen4", model: "Qwen4-35B-A3B",
    description: "Unsloth UD-IQ4_XS with RustingStrata. A 128K context configuration for writing, coding and long documents.",
    runtime: { rustingStrata: "1.7.0", nvrtcReference: "nvrtc64_130_0.dll", optionalQwenCode: "0.29.4" },
    status: "documented-command",
    statusDetail: "The launch flags were checked against the pinned upstream documentation. The clean Windows install has yet to be rerun for this release.",
    command: '.\\rustingstrata-windows-x86_64.exe serve --model ".\\' + shard + '" --gpu --backend cuda --addr 127.0.0.1:8080 --ctx 131072 --k q8 --v q4 --mtp 0 --threads 8 --auto-unload 600',
    settings: textSettings,
    metrics: [
      ["Cold prefill · 95,950 tokens", "90.6 s"],
      ["First-pass decode", "48.5 tok/s"],
      ["Peak dedicated VRAM", "7,934.5 MiB"],
    ],
    timing: "The second turn reused 96,075 cached tokens and decoded at 55.6 tok/s. Reserve context for the reply when trying long inputs.",
    license: "Unsloth’s original quantization is listed as Apache-2.0. RustingStrata and optional Qwen Code are separate software.",
    steps: [
      "On Windows x64, prepare an NVIDIA driver and CUDA NVRTC library. The reference used CUDA 13 NVRTC. See the release and GPU requirements before installing.",
      "Manually download rustingstrata-windows-x86_64.exe and both UD-IQ4_XS shards from the linked sources. Keep the files together and allow at least 32 GB for the published weights, plus additional disk space for the runtime and Windows.",
      "In PowerShell opened in that folder, run the reviewed launch command below, then open http://127.0.0.1:8080 on that PC. Start with a short prompt. Qwen Code is optional.",
    ],
    missing: "If memory is tight, unload other models and start a shorter session. Performance here applies to the recorded 128K configuration.",
    links: [rustRelease, rustDocs, gguf, ["RustingStrata GPU requirements", "https://github.com/RustingStudio/RustingStrata/blob/v1.7.0/README.md#gpu-requirements"]],
  },
  "local-fast": {
    id: "local-fast", model: "Qwen-Image 2.1 Turbo INT8", ...imageSetup,
    description: "The all-rounder for quick images, reference-assisted work and local edits under the research license.",
    metrics: [["Warm text-to-image", "7.5–11.6 s"], ["Reference image run", "18.8 s"], ["Local edit runs", "36–39 s"]],
    timing: "The warm text-to-image interval is measured with the model loaded. The edit and reference workloads are separate runs.",
    license: "Qwen Research License. Research and evaluation use only unless separately licensed for commercial use. Check the encoder and VAE terms too.",
    settings: { checkpoint: "qwen_image_2.1_turbo_int8_convrot.safetensors", textEncoder: "qwen3vl_8b_w4a8.safetensors", vae: "Texture-Fix VAE (exact file pending)", steps: 8, cfg: 1, maxReferenceImages: 2 },
    missing: "The exact Texture-Fix VAE revision, edit graph and provider release are still needed to reproduce the reference run.",
    links: [comfyRelease, comfyInstall, ["Comfy Org Qwen-Image 2.1 files", "https://huggingface.co/Comfy-Org/Qwen-Image-2.1"], ["Qwen Research License", "https://huggingface.co/Qwen/Qwen-Image-2.1/blob/f52e6a529129fff6a994469561673ea45a84043d/LICENSE"], openfilm53],
  },
  "local-typo-poster": {
    id: "local-typo-poster", model: "MOSS-Image-SFT INT8", ...imageSetup,
    description: "A text-to-image specialist for bold Chinese titles and posters. Use the base SFT route when adapter terms are unclear.",
    metrics: [["Warm · 8-step DMD", "9.9–13.9 s"], ["Warm · 25-step SFT", "25.5–46.0 s"]],
    timing: "Historical warm times for two different configurations. The faster 8-step result depends on a separate DMD LoRA.",
    license: "OpenMOSS SFT weights are Apache-2.0. Verify the quantization, encoder and VAE terms. Review any DMD LoRA separately before use.",
    settings: { checkpoint: "moss_image_sft_int8_convrot.safetensors", baseSteps: 25, acceleratedSteps: 8, acceleratedAdapter: "DMD LoRA (tested revision/license pending)", maxReferenceImages: 0 },
    missing: "The tested encoder, VAE, sampler and graph need a versioned public manifest. Keep fine print editable in your layout tool.",
    links: [comfyRelease, comfyInstall, ["Comfy Org MOSS-Image files", "https://huggingface.co/Comfy-Org/MOSS-Image"], ["OpenMOSS SFT model card", "https://huggingface.co/OpenMOSS-Team/MOSS-Image-SFT"], openfilm53],
  },
  "local-film": {
    id: "local-film", model: "Krea 2 Turbo INT8", ...imageSetup,
    description: "A style-first choice for cinematic B-roll, film grain and print-like textures.",
    metrics: [["Warm text-to-image", "16.4–18.7 s"], ["Reference settings", "8 steps / CFG 1"]],
    timing: "Warm OpenFilm and ComfyUI results with the model stack already loaded.",
    license: "Krea 2 Community License with commercial eligibility limits, including a US$1M trailing-12-month revenue threshold. Read the publisher’s terms before use.",
    settings: { checkpoint: "krea2_turbo_int8_convrot.safetensors", steps: 8, cfg: 1, maxReferenceImages: 0 },
    missing: "The tested encoder, VAE and exact graph still need a public manifest. This preset is for generating new images from text.",
    links: [comfyRelease, comfyInstall, ["Comfy Org Krea 2 files", "https://huggingface.co/Comfy-Org/Krea-2"], ["Krea 2 Turbo card & terms", "https://huggingface.co/krea/Krea-2-Turbo"], openfilm53],
  },
  "sa3-medium": audio({
    id: "sa3-medium", model: "Stable Audio 3.0 Medium", checkpoint: "stable_audio_3_medium.safetensors", publisher: medium,
    duration: [3, 300], elapsed: "41.056", testedClip: 300,
    description: "The main-score preset for long instrumental beds. Check for an existing track you have rights to use before generating.",
    limitation: "The range shown is the tested provider’s supported range. Listen through the full score before using it.",
  }),
  "sa3-small-music": audio({
    id: "sa3-small-music", model: "Stable Audio 3.0 Small Music", checkpoint: "stable_audio_3_small_music.safetensors", publisher: smallMusic,
    duration: [3, 180], elapsed: "11.299", testedClip: 8,
    description: "A quick sketch for testing tempo, instrumentation and a short music bed.",
    limitation: "The provider caps this preset at 180 seconds. Above that, tests found sustained static tones.",
  }),
  "sa3-small-sfx": audio({
    id: "sa3-small-sfx", model: "Stable Audio 3.0 Small SFX", checkpoint: "stable_audio_3_small_sfx.safetensors", publisher: smallSfx,
    duration: [0.5, 22], elapsed: "18.055", testedClip: 1.5,
    description: "The dedicated preset for everyday transitions, airy whooshes and interface sounds.",
    limitation: "The synthetic browser demo uses the same target clip length as the historical test. It is a hand-designed example of a transition sound.",
  }),
  "sa3-medium-sfx": audio({
    id: "sa3-medium-sfx", model: "Stable Audio 3.0 Medium · SFX", checkpoint: "stable_audio_3_medium.safetensors", publisher: medium,
    duration: [0.5, 22], elapsed: "13.716", testedClip: 3,
    description: "The impact preset for heavy metallic hits and big cinematic accents.",
    limitation: "For airy whooshes, choose the transition preset. The Medium impact tests surfaced resonance on whoosh prompts.",
  }),
};
