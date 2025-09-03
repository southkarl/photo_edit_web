
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ImageDisplay } from './components/ImageDisplay';
import { editImageWithGemini } from './services/geminiService';
import { SparklesIcon } from './components/Icon';
import { ImageData } from './types';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<ImageData | null>(null);
  const [editedImage, setEditedImage] = useState<ImageData | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [responseText, setResponseText] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage({
        dataUrl: reader.result as string,
        name: file.name,
      });
      setEditedImage(null);
      setError(null);
      setResponseText(null);
    };
    reader.onerror = () => {
      setError("Failed to read the image file.");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = useCallback(async () => {
    if (!originalImage || !prompt.trim()) {
      setError('Please upload an image and enter an editing prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImage(null);
    setResponseText(null);

    try {
      const result = await editImageWithGemini(originalImage.dataUrl, prompt);
      if (result.editedImage) {
        setEditedImage({
          dataUrl: result.editedImage,
          name: `edited-${originalImage.name}`,
        });
      }
      if (result.textResponse) {
        setResponseText(result.textResponse);
      }
      if (!result.editedImage && !result.textResponse) {
        setError("The AI didn't return an image or text. Try a different prompt.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, prompt]);

  return (
    <div className="min-h-screen bg-brand-dark text-brand-light-gray font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            AI Photo Editor
          </h1>
          <p className="mt-2 text-lg text-brand-gray">
            Powered by Gemini's Nano Banana Model
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col space-y-6 bg-brand-dark-light p-6 rounded-2xl shadow-lg border border-gray-700">
            <div>
              <label className="text-xl font-semibold mb-2 block">1. Upload Image</label>
              <ImageUploader onImageUpload={handleImageUpload} />
            </div>
            
            <div>
              <label htmlFor="prompt-input" className="text-xl font-semibold mb-2 block">2. Describe Your Edit</label>
              <textarea
                id="prompt-input"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'add a birthday hat on the cat' or 'make this a watercolor painting'"
                className="w-full h-32 p-3 bg-gray-800 border-2 border-brand-gray rounded-lg focus:ring-2 focus:ring-brand-purple focus:border-brand-purple transition-colors duration-200 resize-none"
                disabled={isLoading}
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={!originalImage || !prompt || isLoading}
              className="w-full flex items-center justify-center gap-2 bg-brand-purple hover:bg-brand-purple-light disabled:bg-brand-gray disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg"
            >
              <SparklesIcon />
              {isLoading ? 'Generating...' : 'Apply Edit'}
            </button>
          </div>

          <div className="bg-brand-dark-light p-6 rounded-2xl shadow-lg border border-gray-700 min-h-[400px]">
             <h2 className="text-xl font-semibold mb-4 text-center">Result</h2>
             {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg text-center">{error}</div>}
             <ImageDisplay
                originalImage={originalImage}
                editedImage={editedImage}
                isLoading={isLoading}
              />
            {responseText && (
                <div className="mt-4 p-4 bg-gray-800 rounded-lg">
                    <h3 className="font-semibold text-purple-400 mb-2">AI Response:</h3>
                    <p className="text-sm">{responseText}</p>
                </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
