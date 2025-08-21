
import { GoogleGenAI } from "@google/genai";
import type { VideoConfig } from '../types';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove data:image/jpeg;base64, prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

const loadingMessages = [
  "Warming up the VEO engines...",
  "Gathering stardust and cosmic rays...",
  "Teaching pixels to dance...",
  "Composing a symphony of light and motion...",
  "Rendering digital dreams into reality...",
  "This can take a few minutes, hang tight!",
  "Polishing the final frames...",
  "Almost there, the masterpiece is nearly complete...",
];

export const generateVideo = async (
  apiKey: string,
  prompt: string,
  config: VideoConfig,
  imageFile: File | null,
  updateLoadingMessage: (message: string) => void
): Promise<string[]> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please provide a valid API Key.");
  }
  const ai = new GoogleGenAI({ apiKey });

  let imagePart;
  if (imageFile) {
    updateLoadingMessage("Encoding reference image...");
    const base64Data = await fileToBase64(imageFile);
    imagePart = {
      imageBytes: base64Data,
      mimeType: imageFile.type,
    };
  }

  updateLoadingMessage("Sending request to the VEO model...");
  let operation = await ai.models.generateVideos({
    model: config.model,
    prompt,
    ...(imagePart && { image: imagePart }),
    config: {
      numberOfVideos: config.numberOfVideos,
      // Aspect ratio seems to not be supported in VEO yet, but keeping for future use
      // aspectRatio: config.aspectRatio, 
    },
  });

  let messageIndex = 0;
  const intervalId = setInterval(() => {
    updateLoadingMessage(loadingMessages[messageIndex]);
    messageIndex = (messageIndex + 1) % loadingMessages.length;
  }, 4000);
  
  updateLoadingMessage(loadingMessages[0]);

  try {
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      updateLoadingMessage("Checking video status...");
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }
  } finally {
      clearInterval(intervalId);
  }

  if (!operation.response?.generatedVideos || operation.response.generatedVideos.length === 0) {
    throw new Error("Video generation failed or returned no results.");
  }
  
  updateLoadingMessage("Downloading generated videos...");

  const videoUrls: string[] = [];

  for (const videoInfo of operation.response.generatedVideos) {
    if (videoInfo.video?.uri) {
      const downloadLink = `${videoInfo.video.uri}&key=${apiKey}`;
      const response = await fetch(downloadLink);
      if (!response.ok) {
        throw new Error(`Failed to download video: ${response.statusText}`);
      }
      const videoBlob = await response.blob();
      const videoUrl = URL.createObjectURL(videoBlob);
      videoUrls.push(videoUrl);
    }
  }

  if (videoUrls.length === 0) {
    throw new Error("Could not retrieve video URLs from the generation result.");
  }

  return videoUrls;
};
