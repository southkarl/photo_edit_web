
import React from 'react';
import { ImageData } from '../types';
import { Loader } from './Loader';
import { ImageIcon } from './Icon';

interface ImageDisplayProps {
  originalImage: ImageData | null;
  editedImage: ImageData | null;
  isLoading: boolean;
}

const ImageCard: React.FC<{ title: string; image: ImageData | null; children?: React.ReactNode; }> = ({ title, image, children }) => (
    <div className="w-full flex flex-col items-center">
        <h3 className="text-lg font-semibold mb-2 text-purple-300">{title}</h3>
        <div className="w-full aspect-square bg-gray-900/50 rounded-lg overflow-hidden flex items-center justify-center relative border border-gray-700">
            {image ? (
                <img src={image.dataUrl} alt={image.name} className="object-contain w-full h-full" />
            ) : (
                children
            )}
        </div>
    </div>
);


export const ImageDisplay: React.FC<ImageDisplayProps> = ({ originalImage, editedImage, isLoading }) => {
  if (!originalImage) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-brand-gray">
        <ImageIcon />
        <p className="mt-4">Your images will appear here</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <ImageCard title="Original" image={originalImage} />
      <ImageCard title="Edited" image={editedImage}>
        {isLoading && <Loader />}
        {!isLoading && !editedImage && 
            <div className="text-center text-brand-gray p-4">
                <p>Your edited image will appear here after generation.</p>
            </div>
        }
      </ImageCard>
    </div>
  );
};
